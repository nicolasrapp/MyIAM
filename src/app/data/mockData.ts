import { User, Application, Entitlement } from "../types";

export const USERS: User[] = [
  { id: "u1", nom: "Alice Martin", type: "Super User", password: "admin123" },
  { id: "u2", nom: "Bruno APS1", type: "APS", password: "aps111" },
  { id: "u3", nom: "Camille APS2", type: "APS", password: "aps222" },
  { id: "u4", nom: "David CCCO", type: "CCCO", password: "ccco11" },
  { id: "u5", nom: "Eva BO", type: "BO", password: "bopass" },
  { id: "u6", nom: "Francois BO2", type: "BO", password: "bopp22" },
];

export const APPLICATIONS: Application[] = [
  { applicationUID: "A1", applicationName: "HR Connect", apsName: "Bruno APS1", boName: "Eva BO", boNameValidation: "Yes", boSuggestedName: "" },
  { applicationUID: "A2", applicationName: "Finance Pro", apsName: "Bruno APS1", boName: "Eva BO", boNameValidation: "No", boSuggestedName: "Finance Professional Suite" },
  { applicationUID: "A3", applicationName: "CRM Core", apsName: "Camille APS2", boName: "Eva BO", boNameValidation: "Yes", boSuggestedName: "" },
  { applicationUID: "A4", applicationName: "Supply Chain Mgr", apsName: "Camille APS2", boName: "Francois BO2", boNameValidation: null, boSuggestedName: "" },
  { applicationUID: "A5", applicationName: "Data Warehouse", apsName: "Bruno APS1", boName: "Francois BO2", boNameValidation: null, boSuggestedName: "" },
  { applicationUID: "A6", applicationName: "IT Service Desk", apsName: "Camille APS2", boName: "Eva BO", boNameValidation: "Yes", boSuggestedName: "" },
  { applicationUID: "A7", applicationName: "Payroll Engine", apsName: "Bruno APS1", boName: "Eva BO", boNameValidation: null, boSuggestedName: "" },
  { applicationUID: "A8", applicationName: "Risk Analytics", apsName: "Camille APS2", boName: "Francois BO2", boNameValidation: "No", boSuggestedName: "Enterprise Risk Analytics" },
  { applicationUID: "A9", applicationName: "Legal Vault", apsName: "Bruno APS1", boName: "Francois BO2", boNameValidation: "Yes", boSuggestedName: "" },
  { applicationUID: "A10", applicationName: "Executive Dashboard", apsName: "Camille APS2", boName: "Eva BO", boNameValidation: null, boSuggestedName: "" },
];

export const ENTITLEMENTS: Entitlement[] = [
  // A1 - HR Connect
  { applicationUID: "A1", entitlementUID: "A1-E1", entitlementName: "HR_READ_ALL", currentEntitlementDefinition: "Allows reading all HR records without restriction across all departments.", targetEntitlementDefinition: "Allows read-only access to HR employee records strictly limited to the user's assigned department scope and reporting chain hierarchy.", apsDone: "Yes", checkCCCO: "OK", boValidation: "OK" },
  { applicationUID: "A1", entitlementUID: "A1-E2", entitlementName: "HR_EDIT_PROFILE", currentEntitlementDefinition: "Allows editing employee profiles globally.", targetEntitlementDefinition: "Grants the ability to modify employee profile data including personal information and job attributes only within the authorized organizational unit assigned to the user.", apsDone: "Yes", checkCCCO: "OK", boValidation: null },
  { applicationUID: "A1", entitlementUID: "A1-E3", entitlementName: "HR_ADMIN", currentEntitlementDefinition: "Full admin rights to HR module.", targetEntitlementDefinition: "Provides full administrative control over the HR module including user provisioning, role assignment, audit log review, and system configuration within defined compliance boundaries.", apsDone: "Yes", checkCCCO: "KO", boValidation: null },
  { applicationUID: "A1", entitlementUID: "A1-E4", entitlementName: "HR_REPORT_EXPORT", currentEntitlementDefinition: "Export any HR report.", targetEntitlementDefinition: "", apsDone: null, checkCCCO: null, boValidation: null },

  // A2 - Finance Pro
  { applicationUID: "A2", entitlementUID: "A2-E1", entitlementName: "FIN_READ_GL", currentEntitlementDefinition: "Read access to General Ledger.", targetEntitlementDefinition: "Provides read-only access to the General Ledger accounts and transaction history limited to fiscal periods and cost centers within the user's approved authorization scope.", apsDone: "Yes", checkCCCO: "OK", boValidation: "OK" },
  { applicationUID: "A2", entitlementUID: "A2-E2", entitlementName: "FIN_APPROVE_PAYMENT", currentEntitlementDefinition: "Approve payments up to any amount.", targetEntitlementDefinition: "Grants the ability to approve financial payment transactions up to the threshold defined in the user's delegation of authority matrix, subject to dual-control requirements.", apsDone: "Yes", checkCCCO: "OK", boValidation: "OK" },
  { applicationUID: "A2", entitlementUID: "A2-E3", entitlementName: "FIN_CLOSE_PERIOD", currentEntitlementDefinition: "Can close any accounting period.", targetEntitlementDefinition: "", apsDone: null, checkCCCO: null, boValidation: null },

  // A3 - CRM Core
  { applicationUID: "A3", entitlementUID: "A3-E1", entitlementName: "CRM_VIEW_CONTACTS", currentEntitlementDefinition: "View all CRM contacts.", targetEntitlementDefinition: "Allows viewing CRM contact records filtered by assigned territory and account segment, excluding confidential prospect data flagged above sensitivity level 3.", apsDone: "Yes", checkCCCO: "OK", boValidation: "OK" },
  { applicationUID: "A3", entitlementUID: "A3-E2", entitlementName: "CRM_EDIT_OPPORTUNITY", currentEntitlementDefinition: "Edit sales opportunities.", targetEntitlementDefinition: "Permits editing of sales opportunity records including stage, value, and associated contacts for opportunities assigned to the user or their managed accounts in the pipeline.", apsDone: "Yes", checkCCCO: "OK", boValidation: "OK" },
  { applicationUID: "A3", entitlementUID: "A3-E3", entitlementName: "CRM_DELETE_RECORD", currentEntitlementDefinition: "Delete CRM records.", targetEntitlementDefinition: "", apsDone: null, checkCCCO: null, boValidation: null },

  // A4 - Supply Chain Mgr
  { applicationUID: "A4", entitlementUID: "A4-E1", entitlementName: "SCM_VIEW_INVENTORY", currentEntitlementDefinition: "View all inventory data.", targetEntitlementDefinition: "Enables read-only visibility into warehouse inventory levels, stock movements, and reorder points for all assigned warehouses within the user's regional scope.", apsDone: "Yes", checkCCCO: null, boValidation: null },
  { applicationUID: "A4", entitlementUID: "A4-E2", entitlementName: "SCM_CREATE_PO", currentEntitlementDefinition: "Create purchase orders.", targetEntitlementDefinition: "", apsDone: null, checkCCCO: null, boValidation: null },
  { applicationUID: "A4", entitlementUID: "A4-E3", entitlementName: "SCM_APPROVE_PO", currentEntitlementDefinition: "Approve purchase orders up to $100K.", targetEntitlementDefinition: "Authorizes approval of purchase orders up to the budget threshold established in the procurement delegation matrix, with mandatory compliance check for vendors on the approved supplier list.", apsDone: "Yes", checkCCCO: null, boValidation: null },

  // A5 - Data Warehouse
  { applicationUID: "A5", entitlementUID: "A5-E1", entitlementName: "DW_READ_SCHEMA", currentEntitlementDefinition: "Read all DW schemas.", targetEntitlementDefinition: "Grants read access to data warehouse schemas and metadata catalogues restricted to the data domains explicitly listed in the user's data stewardship agreement.", apsDone: "Yes", checkCCCO: "OK", boValidation: null },
  { applicationUID: "A5", entitlementUID: "A5-E2", entitlementName: "DW_RUN_QUERY", currentEntitlementDefinition: "Run any SQL query on DW.", targetEntitlementDefinition: "", apsDone: null, checkCCCO: null, boValidation: null },

  // A6 - IT Service Desk
  { applicationUID: "A6", entitlementUID: "A6-E1", entitlementName: "ITSM_VIEW_TICKETS", currentEntitlementDefinition: "View all service tickets.", targetEntitlementDefinition: "Permits viewing of ITSM service request and incident tickets assigned to the user's support queue or escalation group, excluding classified security incident records.", apsDone: "Yes", checkCCCO: "OK", boValidation: "OK" },
  { applicationUID: "A6", entitlementUID: "A6-E2", entitlementName: "ITSM_RESOLVE_TICKET", currentEntitlementDefinition: "Resolve and close tickets.", targetEntitlementDefinition: "Allows marking service tickets as resolved and closing them after documented resolution steps have been recorded, limited to ticket categories matching the user's certified competency domains.", apsDone: "Yes", checkCCCO: "OK", boValidation: "OK" },

  // A7 - Payroll Engine
  { applicationUID: "A7", entitlementUID: "A7-E1", entitlementName: "PAY_VIEW_SLIPS", currentEntitlementDefinition: "View all pay slips.", targetEntitlementDefinition: "Provides read-only access to employee payslip data restricted to the population within the user's HR administrative perimeter and approved by payroll compliance controls.", apsDone: "Yes", checkCCCO: "OK", boValidation: null },
  { applicationUID: "A7", entitlementUID: "A7-E2", entitlementName: "PAY_RUN_PAYROLL", currentEntitlementDefinition: "Execute monthly payroll.", targetEntitlementDefinition: "", apsDone: null, checkCCCO: null, boValidation: null },

  // A8 - Risk Analytics
  { applicationUID: "A8", entitlementUID: "A8-E1", entitlementName: "RISK_VIEW_DASHBOARD", currentEntitlementDefinition: "View risk analytics dashboard.", targetEntitlementDefinition: "Grants access to the enterprise risk analytics dashboard including exposure metrics and KRI indicators limited to risk categories within the user's registered risk domain ownership.", apsDone: "Yes", checkCCCO: null, boValidation: null },
  { applicationUID: "A8", entitlementUID: "A8-E2", entitlementName: "RISK_EDIT_CONTROLS", currentEntitlementDefinition: "Edit risk control parameters.", targetEntitlementDefinition: "", apsDone: null, checkCCCO: null, boValidation: null },

  // A9 - Legal Vault
  { applicationUID: "A9", entitlementUID: "A9-E1", entitlementName: "LEGAL_READ_CONTRACTS", currentEntitlementDefinition: "Read all legal contracts.", targetEntitlementDefinition: "Enables read-only access to executed legal contracts and associated addenda stored in the document vault, subject to need-to-know classification and legal hold restrictions.", apsDone: "Yes", checkCCCO: "OK", boValidation: "OK" },
  { applicationUID: "A9", entitlementUID: "A9-E2", entitlementName: "LEGAL_SIGN_DOCUMENTS", currentEntitlementDefinition: "Digitally sign legal documents.", targetEntitlementDefinition: "Authorizes the application of digital signature on behalf of the organization to legal documents within the scope of the user's signing authority delegation registered in the legal governance system.", apsDone: "Yes", checkCCCO: "OK", boValidation: "OK" },

  // A10 - Executive Dashboard
  { applicationUID: "A10", entitlementUID: "A10-E1", entitlementName: "EXEC_VIEW_KPI", currentEntitlementDefinition: "View all executive KPIs.", targetEntitlementDefinition: "", apsDone: null, checkCCCO: null, boValidation: null },
  { applicationUID: "A10", entitlementUID: "A10-E2", entitlementName: "EXEC_EXPORT_REPORT", currentEntitlementDefinition: "Export executive reports.", targetEntitlementDefinition: "Allows export of executive management reports in PDF and Excel format restricted to the KPI categories and organizational units covered by the user's executive briefing clearance level.", apsDone: "Yes", checkCCCO: null, boValidation: null },
];
