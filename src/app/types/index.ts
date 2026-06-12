export type UserType = "Super User" | "CCCO" | "APS" | "BO";

export interface User {
  id: string;
  nom: string;
  type: UserType;
  password: string;
}

export interface Application {
  applicationUID: string;
  applicationName: string;
  apsName: string;
  boName: string;
  boNameValidation: null | "Yes" | "No";
  boSuggestedName: string;
}

export interface Entitlement {
  applicationUID: string;
  entitlementUID: string;
  entitlementName: string;
  currentEntitlementDefinition: string;
  targetEntitlementDefinition: string;
  apsDone: null | "Yes";
  checkCCCO: null | "OK" | "KO";
  boValidation: null | "OK" | "KO";
}
