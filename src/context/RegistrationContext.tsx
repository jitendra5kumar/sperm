'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { APP_CONFIG, type PackageTierConfig } from '../config/appConfig';
import { fetchAvailablePackages } from '../lib/api';
import { generateRegistrationCode } from '../lib/validation';
import type { RegistrationFormData, SubmissionReceipt } from '../types/donor';

const RECEIPT_SESSION_KEY = 'donor_last_receipt_v1';

function createInitialFormState(
  packageSlug: PackageTierConfig['slug'] = 'standard',
  sampleCount = 10
): RegistrationFormData {
  return {
    registrationUuid: crypto.randomUUID(),
    registrationCode: generateRegistrationCode(),
    fullName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    city: '',
    state: '',
    heightCm: '',
    weightKg: '',
    bloodGroup: '',
    education: '',
    occupation: '',
    medicalHistory: '',
    chronicConditions: '',
    currentMedications: '',
    smokingStatus: '',
    alcoholStatus: '',
    recreationalDrugUse: '',
    familyGeneticConditions: '',
    geneticConditionDetails: '',
    recentHighRiskTravel: '',
    recentTravelDetails: '',
    knownInfections: '',
    packageSlug,
    sampleCount,
    transactionId: '',
    paymentScreenshotFile: null,
  };
}

interface RegistrationContextValue {
  packages: PackageTierConfig[];
  formData: RegistrationFormData;
  currentStep: number;
  setCurrentStep: React.Dispatch<React.SetStateAction<number>>;
  updateForm: (patch: Partial<RegistrationFormData>) => void;
  selectPackageForRegistration: (
    slug: PackageTierConfig['slug'],
    sampleCount: number
  ) => void;
  resetRegistration: () => void;
  lastReceipt: SubmissionReceipt | null;
  setLastReceipt: (receipt: SubmissionReceipt | null) => void;
}

const RegistrationContext = createContext<RegistrationContextValue | null>(null);

export function RegistrationProvider({ children }: { children: React.ReactNode }) {
  const [packages, setPackages] = useState<PackageTierConfig[]>(APP_CONFIG.pricing.packages);
  const [formData, setFormData] = useState<RegistrationFormData>(() =>
    createInitialFormState()
  );
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [lastReceipt, setLastReceiptState] = useState<SubmissionReceipt | null>(() => {
    try {
      const saved = sessionStorage.getItem(RECEIPT_SESSION_KEY);
      return saved ? (JSON.parse(saved) as SubmissionReceipt) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    let active = true;
    fetchAvailablePackages().then((loaded) => {
      if (active && loaded.length > 0) {
        setPackages(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const updateForm = (patch: Partial<RegistrationFormData>) => {
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  const selectPackageForRegistration = (
    slug: PackageTierConfig['slug'],
    sampleCount: number
  ) => {
    setFormData((prev) => ({
      ...prev,
      packageSlug: slug,
      sampleCount,
    }));
  };

  const resetRegistration = () => {
    setFormData(createInitialFormState());
    setCurrentStep(1);
  };

  const setLastReceipt = (receipt: SubmissionReceipt | null) => {
    setLastReceiptState(receipt);
    if (receipt) {
      sessionStorage.setItem(RECEIPT_SESSION_KEY, JSON.stringify(receipt));
    } else {
      sessionStorage.removeItem(RECEIPT_SESSION_KEY);
    }
  };

  return (
    <RegistrationContext.Provider
      value={{
        packages,
        formData,
        currentStep,
        setCurrentStep,
        updateForm,
        selectPackageForRegistration,
        resetRegistration,
        lastReceipt,
        setLastReceipt,
      }}
    >
      {children}
    </RegistrationContext.Provider>
  );
}

export function useRegistration(): RegistrationContextValue {
  const ctx = useContext(RegistrationContext);
  if (!ctx) {
    throw new Error('useRegistration must be used within RegistrationProvider');
  }
  return ctx;
}
