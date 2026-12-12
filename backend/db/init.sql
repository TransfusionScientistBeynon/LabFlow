CREATE TABLE IF NOT EXISTS users(
id SERIAL PRIMARY KEY,
auth0_sub TEXT NOT NULL,
full_name TEXT NOT NULL,
email TEXT NOT NULL,
workplaceId INTEGER NOT NULL,
workplaceName TEXT NOT NULL,
job_role TEXT NOT NULL,
profile_picture TEXT,
authorisation_status TEXT NOT NULL
); 

CREATE TABLE IF NOT EXISTS workplaces(
id SERIAL PRIMARY KEY,
hospital_name TEXT NOT NULL,
associated_referral_lab_id INTEGER NOT NULL,
associated_referral_lab_name TEXT NOT NULL,
telephone_number_routine_hours TEXT NOT NULL,
telephone_number_out_of_hours TEXT NOT NULL,
blood_bank_administrator TEXT NOT NULL
);


CREATE TABLE IF NOT EXISTS patients (
  id SERIAL PRIMARY KEY,
  forename TEXT NOT NULL,
  surname TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  hospital_Number TEXT,
  NHS_Number TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS requests (
  id SERIAL PRIMARY KEY,
  patients_id INTEGER NOT NULL REFERENCES patients(id),
  
  
  PatientStability TEXT NOT NULL,
  BleedingOrHaemolysing TEXT NOT NULL,
  Hb TEXT NOT NULL,
  ClinicalDetails TEXT NOT NULL,
  PatientTransfusedInLastThreeMonths TEXT NOT NULL,
  TransfusionDate TEXT, 
  HospitalId INTEGER NOT NULL,
  HospitalName TEXT NOT NULL,
  LaboratoryContactNumber TEXT NOT NULL,
  ABOGroup TEXT NOT NULL,
  RhDGroup TEXT NOT NULL,
  SerologicalResults TEXT NOT NULL,
  TestRequested TEXT NOT NULL,
  AdditionalInfo TEXT,
  DateRequested TEXT NOT NULL,
  TimeRequested TEXT NOT NULL,
  SampleTransportMethod TEXT,
  DateOfSampleArrival TEXT,
  TimeOfSampleArrival TEXT,
  UnitsRequired TEXT,
  SpecialRequirements TEXT[],
  UnitTransportationMethod TEXT,

  Requester TEXT NOT NULL,
  request_status TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  
);

CREATE TABLE IF NOT EXISTS communication_log (
  id SERIAL PRIMARY KEY,
  patient_id INTEGER NOT NULL REFERENCES patients(id),
  request_id INTEGER NOT NULL REFERENCES requests(id),
  date_of_communication DATE NOT NULL,
  time_of_communication TIME NOT NULL,
  name_of_contact TEXT NOT NULL,
  communication_method TEXT NOT NULL,
  conversation_details TEXT NOT NULL,
  action_details TEXT NOT NULL,
  submitted_by TEXT NOT NULL,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  
);


CREATE TABLE IF NOT EXISTS audit_log (
  id SERIAL PRIMARY KEY,
  request_id INTEGER NOT NULL REFERENCES requests(id),
  action TEXT NOT NULL,
  status_changed_from TEXT NOT NULL,
  status_changed_to TEXT NOT NULL,
  reason TEXT NOT NULL,
  changed_by TEXT NOT NULL,
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);