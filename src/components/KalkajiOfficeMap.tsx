import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin, RefreshCw } from 'lucide-react';

interface LatLngLiteral {
  lat: number;
  lng: number;
}

interface PlacesLocationLike {
  toJSON?: () => LatLngLiteral;
  lat: number | (() => number);
  lng: number | (() => number);
}

interface ResolvedKalkajiLocation {
  displayName: string;
  formattedAddress: string;
  location: LatLngLiteral;
}

const KALKAJI_QUERY = 'Kalkaji, New Delhi, India';

let sessionCachedLocation: ResolvedKalkajiLocation | null = null;
let sessionInFlightLookup: Promise<ResolvedKalkajiLocation> | null = null;

function isQuotaError(err: unknown): boolean {
  const text = err instanceof Error ? `${err.name} ${err.message}` : String(err);
  return (
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('QuotaExceeded') ||
    text.includes('429')
  );
}

function KalkajiMapCanvas() {
  const placesLib = useMapsLibrary('places');
  const apiStatus = useApiLoadingStatus();
  const [resolved, setResolved] = useState<ResolvedKalkajiLocation | null>(
    sessionCachedLocation
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();
  const lastAttemptKeyRef = useRef<string | null>(
    sessionCachedLocation ? KALKAJI_QUERY : null
  );

  const fetchKalkajiLocation = useCallback(async () => {
    if (!placesLib) return;
    if (sessionCachedLocation) {
      setResolved(sessionCachedLocation);
      setErrorMsg(null);
      return;
    }
    if (lastAttemptKeyRef.current === KALKAJI_QUERY) return;
    lastAttemptKeyRef.current = KALKAJI_QUERY;
    setErrorMsg(null);

    try {
      if (!sessionInFlightLookup) {
        sessionInFlightLookup = (async () => {
          const { places } = await placesLib.Place.searchByText({
            textQuery: KALKAJI_QUERY,
            fields: ['displayName', 'formattedAddress', 'location'],
            language: 'en',
            region: 'IN',
            maxResultCount: 1,
          });
          const topPlace = places?.[0];
          const rawLoc = topPlace?.location as PlacesLocationLike | null | undefined;
          if (!topPlace || !rawLoc) {
            throw new Error('Kalkaji location could not be resolved from Places API.');
          }
          const coords: LatLngLiteral =
            typeof rawLoc.toJSON === 'function'
              ? rawLoc.toJSON()
              : {
                  lat:
                    typeof rawLoc.lat === 'function'
                      ? rawLoc.lat()
                      : Number(rawLoc.lat),
                  lng:
                    typeof rawLoc.lng === 'function'
                      ? rawLoc.lng()
                      : Number(rawLoc.lng),
                };

          return {
            displayName: topPlace.displayName || 'Kalkaji, New Delhi',
            formattedAddress: topPlace.formattedAddress || 'Kalkaji, New Delhi, Delhi, India',
            location: coords,
          };
        })();
      }

      const data = await sessionInFlightLookup;
      sessionCachedLocation = data;
      setResolved(data);
    } catch (err: unknown) {
      sessionInFlightLookup = null;
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      setErrorMsg('Map preview temporarily unavailable. Office address details are shown below.');
    }
  }, [placesLib]);

  useEffect(() => {
    if (!placesLib || resolved) return;
    void fetchKalkajiLocation();
  }, [placesLib, resolved, fetchKalkajiLocation]);

  const handleRetry = () => {
    lastAttemptKeyRef.current = null;
    sessionInFlightLookup = null;
    void fetchKalkajiLocation();
  };

  if (
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE ||
    errorMsg
  ) {
    return (
      <div className="w-full h-72 sm:h-80 rounded-lg border border-slate-200 bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-7 h-7 text-blue-700 mb-2" />
        <p className="text-sm font-semibold text-slate-900">
          Software Solutions Technology — Virtual Office
        </p>
        <p className="text-xs text-slate-600 mt-1 mb-3">
          Kalkaji, New Delhi · New Delhi, Mumbai & Bangalore Operations
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="https://www.google.com/maps/search/?api=1&query=Kalkaji%2C+New+Delhi%2C+India"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
          >
            <span>Open Kalkaji in Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Map</span>
          </button>
        </div>
      </div>
    );
  }

  if (!resolved) {
    return (
      <div className="w-full h-72 sm:h-80 rounded-lg border border-slate-200 bg-slate-100 flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-6 h-6 text-blue-700 animate-pulse mb-2" />
        <p className="text-xs font-medium text-slate-600">
          Loading Kalkaji, New Delhi location map...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-2">
      <div className="w-full h-72 sm:h-80 rounded-lg overflow-hidden border border-slate-200">
        <Map
          mapId="DEMO_MAP_ID"
          defaultCenter={resolved.location}
          defaultZoom={15}
          gestureHandling="cooperative"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          <AdvancedMarker
            ref={markerRef}
            position={resolved.location}
            title="Software Solutions Technology — Virtual Office, Kalkaji, New Delhi"
            onClick={() => setInfoOpen((prev) => !prev)}
          >
            <Pin background="#1d4ed8" borderColor="#1e3a8a" glyphColor="#ffffff" />
          </AdvancedMarker>

          {infoOpen && marker && (
            <InfoWindow anchor={marker} onCloseClick={() => setInfoOpen(false)}>
              <div className="p-1 max-w-[230px] text-slate-900">
                <p className="text-xs font-bold text-slate-900">
                  SOFTWARE SOLUTIONS TECHNOLOGY
                </p>
                <p className="text-[11px] text-slate-700 mt-0.5">
                  Virtual Office · {resolved.formattedAddress}
                </p>
                <p className="text-[10px] font-mono text-blue-700 mt-1">
                  UDYAM-DL-08-0125659
                </p>
              </div>
            </InfoWindow>
          )}
        </Map>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-blue-700 shrink-0" />
          <span>{resolved.formattedAddress} (Virtual Office — Kalkaji, New Delhi)</span>
        </span>
        <a
          href="https://www.google.com/maps/search/?api=1&query=Kalkaji%2C+New+Delhi%2C+India"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-blue-700 font-medium hover:underline"
        >
          <span>Directions</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}

export function KalkajiOfficeMap() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    return (
      <div className="w-full h-72 sm:h-80 rounded-lg border border-slate-200 bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-7 h-7 text-blue-700 mb-2" />
        <p className="text-sm font-semibold text-slate-900">
          SOFTWARE SOLUTIONS TECHNOLOGY · Virtual Office
        </p>
        <p className="text-xs text-slate-600 mt-1 mb-3">
          Kalkaji, New Delhi · UDYAM-DL-08-0125659
        </p>
        <a
          href="https://www.google.com/maps/search/?api=1&query=Kalkaji%2C+New+Delhi%2C+India"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
        >
          <span>View Kalkaji, New Delhi on Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey} language="en" region="IN">
      <KalkajiMapCanvas />
    </APIProvider>
  );
}
