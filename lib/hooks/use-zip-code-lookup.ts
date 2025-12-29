import { useState, useTransition } from "react";

interface ZipCodePlace {
  "place name": string;
  state: string;
  "state abbreviation": string;
}

interface ZipCodeResponse {
  places: ZipCodePlace[];
}

interface ZipCodeResult {
  city: string;
  state: string;
  stateAbbreviation: string;
}

export function useZipCodeLookup() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const lookupZipCode = async (
    zipCode: string
  ): Promise<ZipCodeResult | null> => {
    if (!/^[0-9]{5}$/.test(zipCode)) {
      setError("Invalid zip code format");
      return null;
    }
    setError(null);

    return new Promise((resolve) => {
      startTransition(async () => {
        try {
          const response = await fetch(
            `https://api.zippopotam.us/us/${zipCode}`
          );

          if (!response.ok) {
            if (response.status === 404) {
              setError("Zip code not found");
            } else {
              setError("Failed to lookup zip code");
            }
            resolve(null);
            return;
          }

          const data: ZipCodeResponse = await response.json();

          if (!data.places || data.places.length === 0) {
            setError("No location found for this zip code");
            resolve(null);
            return;
          }

          const place = data.places[0];
          const lookupResult = {
            city: place["place name"],
            state: place.state,
            stateAbbreviation: place["state abbreviation"],
          };
          resolve(lookupResult);
        } catch (err) {
          setError("Failed to lookup zip code");
          resolve(null);
        }
      });
    });
  };

  return { lookupZipCode, isPending, error };
}
