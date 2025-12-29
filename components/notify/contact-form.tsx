"use client";

import { useState, useTransition, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  contactFormSchema,
  type ContactFormData,
} from "@/lib/validation/contact-form-schema";
import statesData from "@/lib/states.json";
import { formatPhoneNumber, formatZipCode } from "@/lib/utils";
import { useZipCodeLookup } from "@/lib/hooks/use-zip-code-lookup";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
} from "@/components/ui/field";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
} from "@/components/ui/combobox";

type StatesData = Record<string, string[]>;
const states = statesData as StatesData;

const errorIds = {
  firstName: "firstName-error",
  lastName: "lastName-error",
  email: "email-error",
  phone: "phone-error",
  streetAddress: "streetAddress-error",
  zipCode: "zipCode-error",
  state: "state-error",
  city: "city-error",
} as const;

export default function ContactForm() {
  const [isPending, startTransition] = useTransition();
  const [selectedState, setSelectedState] = useState<string>("");
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [availableCities, setAvailableCities] = useState<string[]>([]);
  const [zipLookupStatus, setZipLookupStatus] = useState<string>("");
  const { lookupZipCode, isPending: isZipPending } = useZipCodeLookup();
  const formRef = useRef<HTMLFormElement>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<ContactFormData>({
    // @ts-expect-error
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
      streetAddress: "",
      zipCode: "",
      city: "",
      state: "",
    },
  });

  const handleZipCodeChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const formatted = formatZipCode(e.target.value);
    setValue("zipCode", formatted, { shouldValidate: false });

    if (formatted.length === 5) {
      setZipLookupStatus("Looking up location for zip code");
      const result = await lookupZipCode(formatted);
      if (result) {
        setSelectedState(result.state);
        setValue("state", result.state, { shouldValidate: true });

        if (states[result.state]) {
          const cities = states[result.state];

          let updatedCities: string[];
          if (!cities.includes(result.city)) {
            updatedCities = [...cities, result.city].sort();
          } else {
            updatedCities = cities;
          }
          setAvailableCities(updatedCities);
          setSelectedCity(result.city);
          setValue("city", result.city, { shouldValidate: true });
        } else {
          setAvailableCities([result.city]);
          setSelectedCity(result.city);
          setValue("city", result.city, { shouldValidate: true });
        }
        setZipLookupStatus(`Location found: ${result.city}, ${result.state}`);
      } else {
        setZipLookupStatus("Could not find location for this zip code");
        toast.error("Could not find location for this zip code");
      }
    } else {
      setZipLookupStatus("");
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setValue("phone", formatted, { shouldValidate: true });
  };

  const handlePhonePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData("text");
    const formatted = formatPhoneNumber(pastedText);
    setValue("phone", formatted, { shouldValidate: true });
  };

  const onSubmit = (data: ContactFormData) => {
    startTransition(async () => {
      try {
        const response = await fetch("/api/notify", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          throw new Error("Failed to submit form");
        }

        reset();
        setSelectedState("");
        setSelectedCity("");
        setAvailableCities([]);

        toast.success("Thanks for filling out the form!");
      } catch (error) {
        console.error("Form submission error:", error);
        toast.error("Failed to submit form. Please try again.");
      }
    });
  };

  const stateNames = Object.keys(states).sort();

  return (
    <div className="w-full max-w-2xl">
      <form
        ref={formRef}
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6"
        aria-busy={isPending}
      >
        {/* Live region for zip code autofill announcements */}
        <div aria-live="polite" aria-atomic="true" className="sr-only">
          {zipLookupStatus}
        </div>

        {/* Name Fields */}
        <FieldGroup>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field data-invalid={!!errors.firstName}>
              <Label htmlFor="firstName">First Name</Label>
              <FieldContent>
                <Input
                  id="firstName"
                  {...register("firstName")}
                  aria-invalid={!!errors.firstName}
                  aria-describedby={
                    errors.firstName ? errorIds.firstName : undefined
                  }
                  aria-required="true"
                  placeholder="John"
                />
                <FieldError
                  id={errorIds.firstName}
                  errors={[errors.firstName]}
                />
              </FieldContent>
            </Field>

            <Field data-invalid={!!errors.lastName}>
              <Label htmlFor="lastName">Last Name</Label>
              <FieldContent>
                <Input
                  id="lastName"
                  {...register("lastName")}
                  aria-invalid={!!errors.lastName}
                  aria-describedby={
                    errors.lastName ? errorIds.lastName : undefined
                  }
                  aria-required="true"
                  placeholder="Doe"
                />
                <FieldError id={errorIds.lastName} errors={[errors.lastName]} />
              </FieldContent>
            </Field>
          </div>
        </FieldGroup>

        <FieldGroup>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field data-invalid={!!errors.email}>
              <Label htmlFor="email">Email</Label>
              <FieldContent>
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? errorIds.email : undefined}
                  aria-required="true"
                  placeholder="john.doe@example.com"
                />
                <FieldError id={errorIds.email} errors={[errors.email]} />
              </FieldContent>
            </Field>

            <Field data-invalid={!!errors.phone}>
              <Label htmlFor="phone">Phone Number</Label>
              <FieldContent>
                <Input
                  id="phone"
                  type="tel"
                  {...register("phone")}
                  onChange={handlePhoneChange}
                  onPaste={handlePhonePaste}
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? errorIds.phone : undefined}
                  aria-required="true"
                  placeholder="123 456 7890"
                />
                <FieldError id={errorIds.phone} errors={[errors.phone]} />
              </FieldContent>
            </Field>
          </div>
        </FieldGroup>
        <FieldGroup>
          <Field data-invalid={!!errors.streetAddress}>
            <Label htmlFor="streetAddress">Street Address</Label>
            <FieldContent>
              <Input
                id="streetAddress"
                {...register("streetAddress")}
                aria-invalid={!!errors.streetAddress}
                aria-describedby={
                  errors.streetAddress ? errorIds.streetAddress : undefined
                }
                aria-required="true"
                placeholder="123 Main Street"
              />
              <FieldError
                id={errorIds.streetAddress}
                errors={[errors.streetAddress]}
              />
            </FieldContent>
          </Field>

          <Field data-invalid={!!errors.zipCode}>
            <Label htmlFor="zipCode">
              Zip Code {isZipPending && "(Autofilling...)"}
            </Label>
            <FieldContent>
              <Input
                id="zipCode"
                {...register("zipCode")}
                onChange={handleZipCodeChange}
                aria-invalid={!!errors.zipCode}
                aria-describedby={errors.zipCode ? errorIds.zipCode : undefined}
                aria-required="true"
                aria-busy={isZipPending}
                placeholder="12345"
                maxLength={5}
                disabled={isZipPending}
              />
              <FieldError id={errorIds.zipCode} errors={[errors.zipCode]} />
            </FieldContent>
          </Field>

          <div className="flex items-center gap-2">
            <div className="w-full h-px border-t border-muted" />
            <div>Or</div>
            <div className="w-full h-px border-t border-muted" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field data-invalid={!!errors.state}>
              <Label htmlFor="state">State</Label>
              <FieldContent>
                <Combobox
                  value={selectedState || null}
                  onValueChange={(value) => {
                    const newState = value || "";
                    setSelectedState(newState);
                    setValue("state", newState, { shouldValidate: true });

                    if (newState && states[newState]) {
                      setAvailableCities(states[newState]);
                      setSelectedCity("");
                      setValue("city", "", { shouldValidate: false });
                    } else {
                      setAvailableCities([]);
                      setSelectedCity("");
                    }
                  }}
                >
                  <ComboboxInput
                    placeholder="Select a state"
                    showClear={!!selectedState}
                    aria-invalid={!!errors.state}
                    aria-describedby={errors.state ? errorIds.state : undefined}
                    aria-required="true"
                  />
                  <ComboboxContent>
                    <ComboboxList>
                      {stateNames.map((stateName) => (
                        <ComboboxItem key={stateName} value={stateName}>
                          {stateName}
                        </ComboboxItem>
                      ))}
                      {stateNames.length === 0 && (
                        <ComboboxEmpty>No state found</ComboboxEmpty>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
                <FieldError id={errorIds.state} errors={[errors.state]} />
              </FieldContent>
            </Field>

            <Field data-invalid={!!errors.city}>
              <Label htmlFor="city">City</Label>
              <FieldContent>
                <Combobox
                  value={selectedCity || null}
                  onValueChange={(value) => {
                    const newCity = value || "";
                    setSelectedCity(newCity);
                    setValue("city", newCity, { shouldValidate: true });
                  }}
                  disabled={!selectedState || availableCities.length === 0}
                >
                  <ComboboxInput
                    placeholder={
                      selectedState ? "Select a city" : "Select a state first"
                    }
                    showClear={!!selectedCity}
                    disabled={!selectedState || availableCities.length === 0}
                    aria-invalid={!!errors.city}
                    aria-describedby={errors.city ? errorIds.city : undefined}
                    aria-required="true"
                  />
                  <ComboboxContent>
                    <ComboboxList>
                      {availableCities.map((city) => (
                        <ComboboxItem key={city} value={city}>
                          {city}
                        </ComboboxItem>
                      ))}
                      {availableCities.length === 0 && (
                        <ComboboxEmpty>No city found</ComboboxEmpty>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
                <FieldError id={errorIds.city} errors={[errors.city]} />
              </FieldContent>
            </Field>
          </div>
        </FieldGroup>

        <div className="flex justify-end pt-4">
          <Button type="submit" disabled={isPending} size="lg">
            {isPending ? "Submitting..." : "Notify Me!"}
          </Button>
        </div>
      </form>
    </div>
  );
}
