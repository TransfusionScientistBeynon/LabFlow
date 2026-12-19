// server.js
const express = require('express');
const path = require('path');
const auth = require("./middleware/auth"); //required to connect middleware for authentication


const app = express();
const cors = require('cors'); // means app will use CORS

// This allows us to accept JSON from the frontend and use CORS
app.use(cors());
app.use(express.json()); // This allows us to parse JSON bodies in incoming requests
app.use(express.static(path.join(__dirname, '../Frontend')));


//Routes for authentication
// Public route (no login needed)
app.get("/", (req, res) => {
  res.send("API is running");
});

// Protected route (requires Auth0 login)
app.get("/api/protected", auth, (req, res) => {
  res.json({
    message: "You are authenticated"
   
  });
});


// database initialization code
const fs = require("fs");
const db = require('./db/connection');


async function initDb() {
  const sql = fs.readFileSync(
    path.join(__dirname, "db", "init.sql"),
    "utf-8"
  );

  await db.query(sql);
  console.log("Database initialized ✅");
}

//Code to test Database connection
db.connect()
  .then(async () => {
    console.log("Connected to PostgreSQL 🎉");
    await initDb();
  })
  .catch(console.err);

//Code for testing initial ESP32 connection with the backend

app.post('/api/esp32BarcodeInfo', async (req,res) =>{

  const esp32Barcode = req.body.barcode

  if (esp32Barcode){
    console.log(esp32Barcode)

      res.status(200).json({
        message: "Barcode recieved is to be updated",
        testRequired: "ABO Group",
        conditions: "37 degrees celsius"
        

      })

  }else{
    res.status(400).json({
      message: "body not valid"

    }) 

  }

})




async function checkIfUserAuthorised(auth0sub){


  const databaseQuery = await db.query(
    `SELECT authorisation_status from users
    WHERE users.auth0_sub = $1`,
    [auth0sub]

  )

  const authorisation_status = databaseQuery.rows[0].authorisation_status

  if (authorisation_status === 'Authorised'){
    return {
      success: true,
      authorisationStatus: authorisation_status 

    }
    

  }else{
    return {
      success: false,
      authorisation_status: authorisation_status

    }

  }

}


async function retrieveUserAuthorisationStatus(auth0Sub){


  try{

  const auth0UserInfo = await db.query(
    `SELECT authorisation_status FROM users 
    WHERE auth0_sub = $1`
    ,[auth0Sub]

  )

  if (auth0UserInfo.rows[0].authorisation_status){

    return{
    success:true,
    UserInfo: auth0UserInfo.rows[0].authorisation_status
    }

  }else{
    return{
      success: false,
      UserInfo: auth0UserInfo.rows[0].authorisation_status

    }

  }

  }catch (error){
    console.error(error)
    
     return{
      success:false,
      message: "Failed to fetch retrieve User Info from database",
      code: "DATABASE_FETCH_USER_ERROR"

    }

  }
  

}

async function requestUserInfoFromAuth0(token){

  try{
    
    const requestUserInfo = await fetch(
            "https://labdash.uk.auth0.com/userinfo",
            {
                headers: {
                    Authorization: `${token}`
                }
            }
        );
      
      const response = await requestUserInfo.json()
      

      return{
        success:true,
        message: "User Info obtained from auth0",
        Auth0UserInfo: response

      }

    }catch (error){
      return {
        success: false,
        message: "Unable to obtain user Info from Auth0",
        error: error
      }

    }
  
    

  }

async function collectAdditionalUserInfoAndCombine(userInformation, auth0UserAuthorizationInfo){



try{

const roles = await auth0UserAuthorizationInfo["https://labflow.uk/roles"];
const labId = await auth0UserAuthorizationInfo["https://labflow.uk/referral_lab_id"]
const workplaceId = await auth0UserAuthorizationInfo ["https://labflow.uk/hospitalId"]

const hospital = await db.query(
  `SELECT hospital_name
   FROM workplaces
   WHERE workplaces.id = $1`
   ,[workplaceId]

)

userInformation.role = roles
userInformation.workplaceName = hospital.rows[0].hospital_name
userInformation.workplaceId = workplaceId

return {
  success:true,
  message: "successfully combined auth0 information",
  User: userInformation

}

}catch (error){
  console.error(error)
  return {
    success: false,
    message: "Unable to add role, workplaceid, workplance name or labId to request",
    ErrorMessage: error

  }

}

}

async function checkIfUserExistsInDatabase(auth0Sub){

  try{

     const checkUser = await db.query (
 `SELECT * FROM users WHERE auth0_sub = $1` , 
 [auth0Sub]
);



if (checkUser.rows.length >0 ) {

  return{
  success:true,
  message: "User already exists in Database",
  user: checkUser.rows

}

}else{
   return{
  success:false,
  message: "New User Detected"

}

}


}catch (error){
    return{
      success: false,
      message: "Unable to check if user exists in database",
      ErrorMessage: error

    }

  }

}

async function amendAuthorisationStatus (userInfo , userExists){


  if (!userExists.success && userInfo.role !='Admin'){
    userInfo.authorisation_status = "Authorised"   //NEEED TO CHANGE THIS LINE INIT

     return {
    success: true,
    message: "Authorisation Status added, new object provided",
    user: userInfo

  }
  }

  if (!userExists.success && userInfo.role == 'Admin'){
    userInfo.authorisation_status = "Authorised"

   return {
    success: true,
    message: "Authorisation Status added, new object provided",
    user: userInfo
}
}

  if (userExists.success && userInfo.authorisationStatus === 'Authorised') {
    return{
    success:true,
    message: "No amendments require user already exists",
    user: userInfo
    }
  
  

  }

  if (userExists.success && userInfo.authorisationStatus !== 'Authorised'){
    return{
      success: false,
      message: "User not authorised and already exists in database",
      user: userInfo

    }

  }

 

}
  

async function insertUsersIntoDatabase(user){

  try{

  const userInsertedIntoDatabase = await db.query(
   `INSERT INTO users (auth0_sub, full_name, email, workplaceId, workplaceName,job_role, profile_picture, authorisation_status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
        RETURNING id`,
        [
        user.sub,
        user.name,
        user.email,
        user.workplaceId,
        user.workplaceName,
        user.role,
        user.picture,
        user.authorisation_status
      ]

        );

 
        return{
          success: true,
          user: user

        }


}catch (error){

  console.error(error)
  return{
  success : false,
  message: "Failed to enter user into database",
  ErrorMessage: error

  }

}
}

  //This route is used for obtaining the users details on login directly from the server

app.post(`/api/getUserInfo`, auth, async (req, res) => {



 const token = req.headers.authorization

  const userInfoRetrievedFromAuth0 = await requestUserInfoFromAuth0(token)


  if (userInfoRetrievedFromAuth0.success) {

  const userInformation = userInfoRetrievedFromAuth0.Auth0UserInfo



  const userInfoCombined = await collectAdditionalUserInfoAndCombine(userInformation, req.auth)

  

  if (userInfoCombined.success){
      
    const userExists = await checkIfUserExistsInDatabase(req.auth.sub)

   
    
    if (userExists.success){
      

      const authorisationCheck = await checkIfUserAuthorised(req.auth.sub)

      const userdbquery = await db.query(
        `SELECT * FROM users 
        WHERE users.auth0_sub = $1`
        ,[req.auth.sub]

      )

      const userForFrontend =  userdbquery.rows[0]

      const isAuthorised = authorisationCheck.success

      if (isAuthorised){
        return res.status(200).json({
          message: "User successfully authorised",
          user: userForFrontend,
          Authorisation: isAuthorised

        })

      }else{


        return res.status(400).json({
          success: false,
          user: userForFrontend,
          message: "User not authorised to view lab dash",
          authorisation: authorisationCheck.authorisation_status

        })

      }


    }else{
      const setAuthorisationStatus = await amendAuthorisationStatus(userInfoCombined.User, userExists)
      
  

      if(setAuthorisationStatus.success){
  
        const checkIfUsersInsertedIntoDatabase = await insertUsersIntoDatabase(setAuthorisationStatus.user)

       
       if (checkIfUsersInsertedIntoDatabase.success){
        const isAuthorised = await checkIfUserAuthorised(req.auth.sub)

      

        return res.status(200).json({
          success: true,
          authorisation: isAuthorised

        })

       }else{
        return res.status(400).json({
          success:false,
          message: "User not authorised",
          authorisation: isAuthorised,
          authorisationStatus: isAuthorised.authorisation_status

        })

       }
    
      
      }else{
        return res.status(400).json({
          success: false,
          message: "Unable to set the users authorisation status, please contact system administrator",
          error: error

        })

      }
      //Now insert user into Database and then link to check userAuthorised Functions


    }


  }else{
    return res.status(400).json({
      userInfoCombined

    })

  }


  }else{
    return res.status(400).json({
      message: userInfoRetrievedFromAuth0
    })

  }

})


app.get('/api/loadHospitalRequests', auth, async (req, res) => {



const userHospitalId = await req.auth ["https://labflow.uk/hospitalId"];


const response = await db.query(


`SELECT 

requests.*,
patients.id AS patients_id,
patients.forename,
patients.surname


FROM requests
JOIN patients ON requests.patients_id = patients.id
WHERE requests.hospitalId = $1
`, [userHospitalId] 

);

const test = await db.query (`SELECT
    requests.id AS request_id,
    requests.patients_id AS request_patient_id,
    patients.id AS actual_patient_id
FROM requests
LEFT JOIN patients
    ON requests.patients_id = patients.id
WHERE requests.id = 26;`);

res.json(response.rows)

});

//Variable used to assign form data with request State for audit trail.
const requestState = {
    requestReceived: "Request Received",
    requestSampleReceived : "Sample received in laboratory",
    requestInProgress : "Sample in progress",
    requestComplete : "Complete"


}

//This dictates the order that status changes should go through. This is used for error handling so if the request goes backwards the user has to validate why.
const orderOfStateTransition = [
  requestState.requestSampleReceived, 
  requestState.SampleReceived,
  requestState.requestInProgress,
  requestState.requestComplete
  

]




//First route to handle form submission from the frontend. It receives the form data, stores it in the in-memory array.
//Also checks for duplicate requests using the checkDuplicateRequest function and if a duplicate is found it returns a 400 status code with an error message. If no duplicate is found it stores the form data and returns a success message.


app.post('/api/formSubmit', auth, async (req, res) => {

  const user = req.auth.sub

  const pageData = req.body; // Get the form data from the request body

  await checkFormDataComplete(pageData)

  async function checkFormDataComplete(pageData){

    //This function checks which information was completed and which wasn't.

    let completedFields = {}
    let emptyKeys = {}

    Object.entries(pageData).forEach(item => {
    const [key, value] = item;
    
if (typeof value === 'string' && value.trim() !== ''){
      completedFields[key] = value
    }
    
    if (typeof value !== 'string' && value.length >0){
      completedFields[key] = value

    }
  
    if (typeof value === 'string' && value.trim() === ''){
    
    emptyKeys[key] = value

    }

    if (typeof value !== 'string' && value.length === 0){
      emptyKeys[key] = value

    }
    
});


 await checkIfMandatoryFieldsAreComplete(completedFields, emptyKeys)
  }


  async function checkIfMandatoryFieldsAreComplete(completedFields, emptyKeys){

// creates an object with the requests validation criteria for submission to the database.
  let validationCriteria = {
  forename : true,
  surname : true,
  date_of_birth : true,
  hospital_number : true,
  nhs_number : true,

  patient_stability: true,
  bleeding_or_haemolysing: true,
  haemoglobin : true,
  clinical_details : true,

  transfusion_history : true,
  transfusion_history_date : false,

  abo_group: true,
  rhd_group : true,
  serological_results : true,

  test_required : true,
  additional_information : false,
  sample_transportation : true,

  date_of_sample_arrival : true,
  time_of_sample_arrival : true,

  test_date_required : true,
  test_time_required : true,

  no_units_required : false,
  unit_spqr : false,
  unit_transportation_method : false
  }

   
    //looks through completed fields and decides which fields are required for later validation based on form criteria
   Object.entries(completedFields).forEach(([key, value]) => {

    if (key === 'transfusion_history' && value === 'Yes') {
        validationCriteria.transfusion_history_date = true;
    }


    if (key === 'test_required' && value === 'Antibody identification and crossmatch' ){
      validationCriteria.no_units_required = true;
      validationCriteria.unit_spqr = true;
      validationCriteria.unit_transportation_method = true;
    }

    if (key === 'hospital_number'  && value.trim() != ''){
    
      validationCriteria.nhs_number = false;

    }

    if (key === 'nhs_number' && value.trim() != ''){
    
      validationCriteria.hospital_number = false;

    }

   



});

   const requiredFields = Object.entries(validationCriteria) //Creates object into key  and values so we can iterate through it.
  .filter(([key, value]) => value === true) //Filters out results that aren't required
  .map(([key, value]) => key) //.map makes a new array from our iteration only providing the keys that we want as we no longer need the value.
 
  const completedFieldsIteration = Object.entries(completedFields)
  .map(([key, value]) => key) //removes the values from the completedFileds array to make comparison easier.

  const areMandatoryFieldsComplete = requiredFields.every(requiredParameter => //.every is a function which iterates through each item and checks that fields within requiredparameters matches the completed fields. This checks all mandatory fields are completed
  completedFieldsIteration.includes(requiredParameter)
  );


  if (areMandatoryFieldsComplete){
    await checkValuesProvidedAreValid(areMandatoryFieldsComplete, completedFields,requiredFields,completedFieldsIteration)

  }else{

    
   
    return res.status(400).json({
     message: "Mandatory fields not completed",
     mandatoryFields: requiredFields,
     completedFields: completedFieldsIteration,
     status: 400

    })

  }
  

 
}

async function checkValuesProvidedAreValid(areMandatoryFieldsComplete, completedFields, requiredFields, completedFieldsIteration){

  const currentDate = new Date;
  const currentTime = new Date;

  const stringDate = JSON.stringify(currentDate)
  const stringAndSliceDate = stringDate.slice(1,11)

  const stringTime = JSON.stringify(currentTime)
  const stringAndSliceTime = stringTime.slice(12,17)

const joinCurrentDateTime = stringAndSliceDate.concat(stringAndSliceTime)

const dateOfSampleArrival = completedFields.date_of_sample_arrival
const timeOfSampleArrival = completedFields.time_of_sample_arrival
const combinedDateTimeSampleArrival = dateOfSampleArrival.concat(timeOfSampleArrival)

const dateSampleRequested = completedFields.test_date_required
const timeSampleRequested = completedFields.test_time_required
const combinedDateTimeTestRequired = dateSampleRequested.concat(timeSampleRequested)

const patientLastTransfused = completedFields.transfusion_history_date
const completedFieldsDateObject = new Date(completedFields.transfusion_history_date)
  const todayDateObject = new Date
  const threeMonthsAgo = new Date
   threeMonthsAgo.setMonth(todayDateObject.getMonth() - 3)
   



  const valueCheck = {
    haemoglobin : false,  
    date_of_birth : false,
    date_of_sample_arrival: false,
    test_date_required: false,
    transfusion_history_date : false

    
  }

  const invalidErrorMessages = {



  }

  if (completedFields.haemoglobin < 15 || completedFields.haemoglobin >250){
   
    valueCheck.haemoglobin = false;
    invalidErrorMessages.haemoglobin = "Hb values <15 or >250 are invalid"
  }else{
    valueCheck.haemoglobin = true;

  }

  if (completedFields.date_of_birth > stringAndSliceDate){

    valueCheck.date_of_birth = false;
    invalidErrorMessages.date_of_birth = "Date of Birth cannot be beyond today's date"    

  }else{
    valueCheck.date_of_birth = true;

  }

  if (combinedDateTimeSampleArrival < joinCurrentDateTime){


    valueCheck.date_of_sample_arrival = false;
    invalidErrorMessages.date_of_sample_arrival = "Sample cannot arrive before current date/time"


  }else{
    valueCheck.date_of_sample_arrival = true;
    
  }

  if (combinedDateTimeTestRequired < joinCurrentDateTime || combinedDateTimeTestRequired < combinedDateTimeSampleArrival){

    valueCheck.test_date_required = false;
    invalidErrorMessages.test_date_required = "Date and time of test results can't be before current date/time and must be after sample arrival date" 

  }else{
    valueCheck.test_date_required = true;

  }

  

  if (completedFields.transfusion_history_date > stringAndSliceDate || completedFieldsDateObject < threeMonthsAgo ){
    valueCheck.transfusion_history_date = false;
    invalidErrorMessages.transfusion_history_date = "Transfusion Date can't be beyond today's date and must be within the last 3 months. Select 'no' if patient not transfused in the last 3 months"
    
    
  }else{
    valueCheck.transfusion_history_date = true;
  }
  
  const areCompletedFieldsValid = Object.values(valueCheck).every(condition => condition === true)
  
let invalidFields = []

 const checkWhichFieldsAreInvalid = Object.entries(valueCheck).forEach(([key,value]) => {


  
    if (value === false){

      invalidFields.push(key)

    }

 });


 await formValidationResultHandler(areMandatoryFieldsComplete, areCompletedFieldsValid, requiredFields, completedFieldsIteration, invalidFields, invalidErrorMessages)

}

async function formValidationResultHandler(areMandatoryFieldsComplete, areCompletedFieldsValid, requiredFields, completedFieldsIteration, invalidFields, invalidErrorMessages){

  if (areMandatoryFieldsComplete && areCompletedFieldsValid){

     const checkForMerges = await checkForPossibleMergeEvents();
 

    if (!checkForMerges.success){
      return res.status(409).json({
           PossibleMergeEvent : checkForMerges

        })
    }
    
  if (typeof pageData.mergeRequestDecision !== 'number'){
  

    
   const patientExists = await checkIfPatientExists();

  if (patientExists.success){

      const checkRequestAddedToExistingPatient = await addRequestToExistingPatient(patientExists.KnownPatient.id, pageData)
     

      return res.status(200).json({
        success: true,
        message: "Entered a new request into an existing patient record",
        code: "REQUEST_ADDED_TO_EXISTING_PATIENT"

      })
      
    }

 

  if (!patientExists.success){


    const checkUserWorkplaceAdded = await addUserWorkplaceToRequest();  


    if (checkUserWorkplaceAdded.success){

      const workplaceId = checkUserWorkplaceAdded.workplaceId
      const workplaceName = checkUserWorkplaceAdded.workplaceName

      const checkPatientDemographicsInsertedIntoDatabase = await insertPatientDemographics();
      
      if (checkPatientDemographicsInsertedIntoDatabase.success){

      const patientDemoData = checkPatientDemographicsInsertedIntoDatabase.patientDemoData


      const checkRequestInsertedIntoDatabase =  await insertRequestIntoDatabase(patientDemoData, workplaceId, workplaceName)

      if (checkRequestInsertedIntoDatabase.success){

        const user = req.auth.sub
        const action = "New request inserted into database"
        const reason = "User submitted new request"
        
        const checkAuditTrailUpdate = updateAuditTrailOnFormSubmission(checkRequestInsertedIntoDatabase.patientId, checkRequestInsertedIntoDatabase.requestId, action, reason, user)
        
        return res.status(200).json({

            success: true,
            message: "Request successfully stored in the database",
            successfulSubmissionState: true

          })

      }else{
        return res.status(400).json({
          success: false,
          message: "Failed to insert request into database",
          status: 400
        })

      }

      

      }else{
        return res.status(400).json({
          message: "Failed to insert patient Demographics into Database",
          status: 400

          })

        }
      
    }else{
      return res.status(400).json({
        message: "Unable to Attach User's Workplace to the request",
        status: 400

      })

    }

  }

  }else{

    return res.status(200).json({
      success: true,
      message: "Attached request to patient user selected",
      MergeRequestDecision: "reset"    

    })



  }

}else{

    return res.status(400).json({
      message: "Form Validation check failed",
      status: 400,
      mandatoryFields: requiredFields,
      completedFields: completedFieldsIteration,
      InvalidFields: invalidFields,
      InvalidErrorMessages: invalidErrorMessages

    })

}

}


async function checkIfPatientExists () {

  try{

  const databaseLookup = await db.query(
    `SELECT *
     FROM patients
    
     WHERE 
    forename = $1
    AND 
    surname = $2
    AND
    date_of_birth = $3
    AND
    (
    hospital_number IS NOT DISTINCT FROM $4
    OR 
    nhs_number IS NOT DISTINCT FROM $5 
    RETURNING id
  )
    `,
    [pageData.forename, pageData.surname, pageData.date_of_birth, pageData.hospital_number, pageData.nhs_number]


  );

  if (databaseLookup.rows.length === 0){

    return{
      success: false,
      message: "Patient Doesn't exist in Database",
      patientsId: id

    }
  }else if(databaseLookup.rows.length >0){

    return{
      success: true,
      message: "Patient already exists",
      code: "PATIENT_KNOWN",
      KnownPatient: databaseLookup.rows[0]
      

    }

  }

  }catch(error){

    return{
      success:false,
      message: "Database unable to check for errors",
      error: error

    }


  }
  


}

async function checkForPossibleMergeEvents(){
//:: specifies type of data parameter holds

if (pageData.mergeRequestDecision === ''){
  try{
  const databaseLookup = await db.query(
    `SELECT *
     FROM patients
    
     WHERE 
    forename = $1
    AND 
    surname = $2
    AND
    date_of_birth = $3
     AND (
        $4::TEXT IS NULL
        OR hospital_number IS DISTINCT FROM $4::TEXT
    )

    AND (
        $5::TEXT IS NULL
        OR nhs_number IS DISTINCT FROM $5::TEXT
    )

    `
  , [pageData.forename, pageData.surname, pageData.date_of_birth, pageData.hospital_number, pageData.nhs_number]
  )


  if(databaseLookup.rows.length > 0) {
    return{
      success: false,
      message: "Potential merge request located",
      potentialMergeRequest: databaseLookup.rows

    }
  }else{
    
    return{
      success: true

    }

  }
  
  }catch(error){
    return{ 
      status:(400),
      message: "Unable to checkDatabase for potential merges",
      error: error,
      errorCode: "MERGE_CHECK_FAILED",

    }

  }

}else if (pageData.mergeRequestDecision === "performed"){
  return{
    success:true

  }
}else if (typeof pageData.mergeRequestDecision === 'number'){

    const patientToMerge = pageData.mergeRequestDecision
    const wasPatientAdded = await addRequestToExistingPatient(patientToMerge, pageData)

      

      
    if (wasPatientAdded.success){

    const action = "New request submitted"
    const reason = "User created new request"
    const user = req.auth.sub

    console.log("WasPatientAdded" , wasPatientAdded)
    
    const checkAuditTrailUpdated = await updateAuditTrailOnFormSubmission(wasPatientAdded.patientsId, wasPatientAdded.requestId, action, reason, user);


      return{
        success:true
        

      }

    }
}

}

async function addUserWorkplaceToRequest(){

try{
   const databaseUser = await db.query(
    `SELECT workplacename, workplaceid FROM users WHERE auth0_sub = $1`,
    [user]

    
  );

  const workplaceName = databaseUser.rows[0].workplacename
  const workplaceId = databaseUser.rows[0].workplaceid

  
    return{
      success: true,
      message: "WorkplaceName and Id sent Successfully",
      workplaceName : workplaceName,
      workplaceId: workplaceId

    }

  }catch (error){
    return{
      success: false,
      message: "Unable to retrieve workplace",
      error: error

    }

  }


}

 async function insertPatientDemographics(){

  try{
//NULLIF nullifies the column if the trim of $4 or $5 are empty
      const patientDemoData = await db.query(
      `INSERT INTO patients (forename, surname, date_of_birth, hospital_number, NHS_number)
        VALUES (
        $1,
        $2,
        $3, 
        NULLIF(TRIM($4),''),  
        NULLIF(TRIM($5),'')
      ) 
        RETURNING id`,
        [
        pageData.forename,
        pageData.surname,
        pageData.date_of_birth,
        pageData.hospital_number,
        pageData.nhs_number
      ]

        );
        return {
          success: true,
          message: "Patient Demographics successfully entered into the database",
          patientDemoData: patientDemoData
          }
      }catch (error){
        console.error("This is the error", error)
          return {
            success: false,
            message: "Failed to Insert patient Demographics into the database",
            error: error

          }
  }

 }

async function insertRequestIntoDatabase(patientDemoData, workplaceId, workplaceName){

 

  const patientId = patientDemoData.rows[0].id;

  try{

  const locatePhoneNumber= await db.query(
    `SELECT telephone_number_routine_hours FROM workplaces 
    
    WHERE workplaces.id = $1`,
    [workplaceId]

  )

  const telephoneNumber = locatePhoneNumber.rows[0].telephone_number_routine_hours
  console.log(telephoneNumber)

   const requestData = await db.query(
  `INSERT INTO requests (
  patients_id,
  PatientStability,
  BleedingOrHaemolysing,
  Hb,
  ClinicalDetails,
  PatientTransfusedInLastThreeMonths,
  TransfusionDate, 
  HospitalId,
  HospitalName,
  LaboratoryContactNumber,
  ABOGroup,
  RhDGroup,
  SerologicalResults,
  TestRequested,
  AdditionalInfo,
  DateRequested,
  TimeRequested,
  SampleTransportMethod,
  DateOfSampleArrival,
  TimeOfSampleArrival,
  UnitsRequired,
  SpecialRequirements,
  UnitTransportationMethod,

  Requester,
  request_status)
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25)
  RETURNING id`,
  [
    patientId,
    pageData.patient_stability,
    pageData.bleeding_or_haemolysing,
    pageData.haemoglobin,
    pageData.clinical_details,
    pageData.transfusion_history,
    pageData.transfusion_history_date,
    workplaceId,
    workplaceName,
    telephoneNumber,
    //THIS IS WHERE I INSERT NEW VARIABLES FROM USER INFO
    pageData.abo_group,
    pageData.rhd_group,
    pageData.serological_results,
    pageData.test_required,
    pageData.additional_information,
    pageData.test_date_required,
    pageData.test_time_required,
    pageData.sample_transportation,
    pageData.date_of_sample_arrival,
    pageData.time_of_sample_arrival,
    pageData.no_units_required,
    pageData.unit_spqr,
    pageData.unit_transportation_method,

   
    pageData.requester || "Unknown Requester",
    requestState.requestReceived,
  ]
   );

   return{
    success: true,
    message: "Request successfully submitted into the database",
    successfulSubmissionState: true,
    patientId: patientId,
    requestId: requestData.rows[0].id

   }

  }catch (error){
     console.error(error)
    return{
      success: false,
      message: "Failed to insert the request into the database",
      error: error

    }

  }


  
}

async function addRequestToExistingPatient(patientToMerge, pageData){

  const patientId = patientToMerge
  

  const checkUserWorkplaceAdded = await addUserWorkplaceToRequest()

  if (checkUserWorkplaceAdded.success){

      const workplaceId = checkUserWorkplaceAdded.workplaceId
      const workplaceName = checkUserWorkplaceAdded.workplaceName
      const telephoneNumber = 0;


  
  try{
    const insertRequestIntoExistingPatient = await db.query (
  `INSERT INTO requests (patients_id,
  PatientStability,
  BleedingOrHaemolysing,
  Hb,
  ClinicalDetails,
  PatientTransfusedInLastThreeMonths,
  TransfusionDate, 
  HospitalId,
  HospitalName,
  LaboratoryContactNumber,
  ABOGroup,
  RhDGroup,
  SerologicalResults,
  TestRequested,
  AdditionalInfo,
  DateRequested,
  TimeRequested,
  SampleTransportMethod,
  DateOfSampleArrival,
  TimeOfSampleArrival,
  UnitsRequired,
  SpecialRequirements,
  UnitTransportationMethod,

  Requester,
  request_status)
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25)
  RETURNING id`,
  [
    patientId,
    pageData.patient_stability,
    pageData.bleeding_or_haemolysing,
    pageData.haemoglobin,
    pageData.clinical_details,
    pageData.transfusion_history,
    pageData.transfusion_history_date,
    workplaceId,
    workplaceName,
    telephoneNumber,
    //THIS IS WHERE I INSERT NEW VARIABLES FROM USER INFO
    pageData.abo_group,
    pageData.rhd_group,
    pageData.serological_results,
    pageData.test_required,
    pageData.additional_information,
    pageData.test_date_required,
    pageData.test_time_required,
    pageData.sample_transportation,
    pageData.date_of_sample_arrival,
    pageData.time_of_sample_arrival,
    pageData.no_units_required,
    pageData.unit_spqr,
    pageData.unit_transportation_method,

   
    pageData.requester || "Unknown Requester",
    requestState.requestReceived,
  ]
   ); 


  return {
    success:true,
    message: "Request added to an existing patient",
    code: "ADDED_REQUEST_TO_EXISTING_PATIENT",
    patientsId: patientId,
    requestId: insertRequestIntoExistingPatient.rows[0].id

  }

  }catch (error){
    console.error(error)

    return{
    success: false,
    message: "Unable to add request to existing patient",
    code: "MERGE_REQUEST_FAILED",
    error: error

  }

}

  }
}

});

async function updateAuditTrailOnFormSubmission(patientId, requestId, action, reason, user){
  
  try{
  const insertDb = await db.query(`INSERT INTO audit_log (patients_id, request_id, action, reason, changed_by)
  values ($1, $2, $3, $4, $5)`, 
  [patientId, requestId, action, reason, user ]
  )

  return{
    success:true

  }

}catch(error){
  console.error(error);

}

}

app.post("/api/tableRequestSearch", auth, async (req,res) =>{


  const searchTerm = req.body.searchTerm

  console.log(searchTerm, "This is search term")
   const hospitalId = req.auth['https://labflow.uk/hospitalId']  

   const filterStatus = req.body.filterStatus

try{
  const searchResult = await db.query(
  `SELECT 

requests.*,
patients.id AS patients_id,
patients.forename,
patients.surname

FROM requests

   JOIN patients ON requests.patients_id = patients.id
   JOIN workplaces ON requests.hospitalid = workplaces.id


  
  WHERE
  
  (forename ILIKE $1
  OR surname ILIKE $1
  OR hospital_number ILIKE $1
  OR nhs_number ILIKE $1
)
  AND workplaces.associated_referral_lab_id  = $2
  AND CASE 
  WHEN $3 = 'Incomplete' THEN requests.request_status IN ('Request Received', 'Sample Received', 'Sample in Progress')
  WHEN $3 = 'All Requests' THEN requests.request_status IN ('Request Received', 'Sample Received', 'Sample in Progress', 'Completed')
  ELSE requests.request_status = $3
  END
   `
  , [`%${searchTerm}%`,
    hospitalId, filterStatus
  ]

  //The percentages around the search Term act as a wildcard, they tell SQL that we are looking for any request that contains the word charlie

)

 res.status(200).json({
    message: "Search successful",
    queriesReturned: searchResult.rows.length,
    SearchResults: searchResult.rows
 })

}catch(error){
  console.error(error)

   res.status(400).json({
    message: "Search Unsuccessful. Please try again",
    error: error
    

  })   

}

})

   
app.post("/api/myHospitalsOustandingRequestSearch", auth, async (req, res) =>{

  const stringUserInfo = JSON.stringify(req.auth)

  

 function checkUserRole(){

    if (stringUserInfo.includes("/hospitalId")){
    
      return true


     

    }else{
      return false

    }
  
  }

  if (checkUserRole() === true){
 const searchTerm = req.body.searchTerm

 const hospitalId = req.auth['https://labflow.uk/hospitalId']  



try{
const searchResult = await db.query(
  `SELECT * from patients
   JOIN requests ON patients.id = requests.patients_id
  WHERE 
  (forename ILIKE $1
  OR surname ILIKE $1
  OR hospital_number ILIKE $1
  OR nhs_number ILIKE $1
)
  AND hospitalid = $2

 
   `
  , [`%${searchTerm}%`,
    hospitalId
  ]

  //The percentages around the search Term act as a wildcard, they tell SQL that we are looking for any request that contains the word charlie

)

console.log(searchResult.rows.length, "Results returned")

 res.status(200).json({
    message: "Search successful",
    queriesReturned: searchResult.rows.length,
    SearchResults: searchResult.rows
 })

}catch(error){
  console.error(error)

   res.status(400).json({
    message: "Search Unsuccessful. Please try again",
    error: error
    

  })

}
 
}else{

  res.status(200).json({
    status: 200,
    Message: "Invalid permissions , please contact a system administrator"

})
}

})




app.post(`/api/loadReferralRequests`, auth, async (req, res) =>{

  const userRole = req.auth['https://labflow.uk/roles']
  const filterStatus = req.body.filterStatus

  


  if (userRole.includes("BMS-ReferralLab")){
    const userReferralId = await req.auth ["https://labflow.uk/hospitalId"];


  }

const userWorkplaceId = await db.query (`SELECT

users.workplaceid FROM users

WHERE users.auth0_sub = $1 
`,[req.auth.sub]
)

const numberWorkplaceId = Number(userWorkplaceId.rows[0].workplaceid)




try{
const response = await db.query(

`SELECT 

requests.*,
patients.id AS patients_id,
patients.forename,
patients.surname

FROM requests
JOIN patients ON requests.patients_id = patients.id
JOIN workplaces ON requests.hospitalid = workplaces.id

WHERE workplaces.associated_referral_lab_id = $1 
AND 
CASE 
WHEN $2 = 'Incomplete' THEN requests.request_status IN ('Request Received', 'Sample Received', 'Sample in Progress')
WHEN $2 = 'All Requests' THEN requests.request_status IN ('Request Received', 'Sample Received', 'Sample in Progress', 'Completed')
ELSE
requests.request_status = $2
END


`, [numberWorkplaceId, filterStatus] 



);

console.log(response.rows.length, "this is length")


res.json(response.rows)
}catch(error){
  console.error(error)
 

}

})





async function retrieveFullRequestData(patientId, requestId){

  console.log("Patient id at function", patientId)
  console.log("RequestId at function", requestId)

  try {
    const queryRequest = await db.query(
      `SELECT * FROM patients 
      JOIN requests ON patients.id = requests.patients_id 
      WHERE requests.id = $1 AND patients_id = $2`
      ,[requestId,
        patientId
      ]
      
      
    );

    return {
      success: true,
      message: "Full request data retrieved",
      request: queryRequest.rows

    }
  }catch (err){
    console.log(err);
    return {
      Message: "Unable to retrieve all requests from database",
      fullMessage: err.message,
      fullError: err
    }
  
  }

}
app.post('/api/getformData/fullRequestView', async (req, res) => {

console.log(req.body.fullRequestView, "This is the info from front end")


  const patientId = req.body.fullRequestView.patientId
  const requestId = req.body.fullRequestView.requestId

  
  const requestRetrieved = await retrieveFullRequestData(patientId, requestId)

  if (requestRetrieved.success){
    return res.status(200).json({
      requestRetrieved

    })

  }else{
    return res.status(400).json({
      success: false,
      message: "Unable to retrieve request"


    })

  }

});

async function checkStatusOfCurrentRequest(patientId, requestId){

  const dbquery = await db.query(
    `SELECT requests.request_status FROM requests
    JOIN patients ON requests.patients_id = patients.id

    WHERE 
    patients.id = $1 AND requests.id = $2
    `
    , [patientId, requestId]


  )


  const currentRequestStatus = dbquery.rows[0].request_status
   return{
    success:true,
    currentStatus: currentRequestStatus

   }
   

}

async function checkStatusChangeValid(userAction, patientId, requestId, currentStatus){

  const userActionTranslation = {
    "Receipt Sample": "Sample Received",
    "Start Testing" : "Sample in Progress",
    "Finish Testing" : "Completed"

  }

  const proposedStatusChange = userActionTranslation[userAction]

  const orderOfStatusTransitions = ["Request Received","Sample Received","Sample in Progress", "Completed"]

  const proposedStatusIndex = orderOfStatusTransitions.findIndex((item) => {
    return item === proposedStatusChange;

  })

  const currentStatusIndex = orderOfStateTransition.findIndex((item)=>{
    return item === currentStatus

  })

  if (proposedStatusIndex < currentStatusIndex){
    return{
      success:false,
      message: "Invalid Status",
      currentStatus: currentStatus,
      proposedStatus: proposedStatusChange

    }

  }else{
    return{
      success: true,
      currentStatus: currentStatus,
      statusChangeTo: orderOfStatusTransitions[proposedStatusIndex]

    }

  }

}

async function updateRequestStatus(patientId, requestId, statusChange){

  try{

    const currentStatusQuery = await db.query(
      `SELECT 
      requests.request_status FROM requests
      
      JOIN patients ON requests.patients_id = patients.id
      WHERE requests.id = $2 AND 
      requests.patients_id = $1 AND
      patients.id = $1`
    , [patientId, requestId]
    )

    const currentStatus = currentStatusQuery.rows[0].request_status

    const dbquery =
      await db.query(
      `UPDATE requests

      SET request_status = $1

      
      
      WHERE 
      patients_id = $2 AND
      id = $3
        `,
      [statusChange, patientId, requestId] 

    )

   return{
    success:true,
    currentStatus: currentStatus,
    statusChangedTo: statusChange,
    message: "Status updated in database"

   } 

  }catch(error){
    console.error(error)
    return{
      success:false,
      message: "Database failure"

    }

  }

}

async function updateStatusChangeInAuditTrail(userSub, statusChangedFrom, statusChangedTo, patientId, request){
 
  try{
  const reasonsForChange = ["Sample Received", "Testing started", "Testing Finished"]

  const action = `User status update from "${statusChangedFrom}" to  "${statusChangedTo}"`
  const reason = "Sample Status Update"


  const dbStatusChange = await db.query(
    `INSERT INTO audit_log (patients_id, request_id,  action, reason, changed_by )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id
    `
    ,
    [patientId, request, action, reason, userSub]

  )

  return{
    success:true,
    message:"Audit trail updated with status changes"

  }

}catch(error){
  console.error(error)

  return{
    success:false,
    message: "Failed to update audit trail at status change",
    error: error

  }

} 

}


// A route to update the status of a request. 
app.post('/api/validateStatusChange', auth, async (req, res) => {

const patientId = req.body.patientId
const requestId = req.body.requestId
const userAction = req.body.userAction
const userRole = req.auth["https://labflow.uk/roles"]


if (userRole.includes("BMS-ReferralLab")){

  const statusOfCurrentRequest = await checkStatusOfCurrentRequest(patientId, requestId)
  
  if (statusOfCurrentRequest.success){

    const currentStatus = statusOfCurrentRequest.currentStatus

    const statusChangeValid = await checkStatusChangeValid(userAction, patientId, requestId, currentStatus)
   
    if (statusChangeValid.success){

      const requestStatusUpdated = await updateRequestStatus(patientId, requestId, statusChangeValid.statusChangeTo)

      if (requestStatusUpdated.success){
            
      const statusChangeUpdatedInAuditTrail = await updateStatusChangeInAuditTrail(req.auth.sub, requestStatusUpdated.currentStatus, requestStatusUpdated.statusChangedTo, patientId, requestId)
      console.log(statusChangeUpdatedInAuditTrail)
        if (statusChangeUpdatedInAuditTrail.success){
          return res.status(200).json({
            success:true,
            message:"Status change successfully updated in audit trail"

          })

        }

      }else{
        return res.status(400).json({
          success:false,
          message: "Unable to update request status"
        })

      }

    }else{
    return res.status(400).json({
    success: "False",
    message: "Invalid status change"
 })

    }

  }else{
    return res.status(400).json({
      success:false,
      message: "Unable to determine status of current request"

    })

  }
   
}

});



app.post('/api/validateModalReason', auth, async (req, res) => {


  const token = req.headers.authorization

  const reason = req.body.reason
  const requestId = req.body.modalBoxRequestId
  const action = req.body.submitAction



    


  let updateStatusResponse = {
    status:"",
    message:"",
    requestedAction: action,
    requestId: requestId,
    reason,
    ChangedBy: req.auth.sub,
    newMatchStatus: actionTranslationTable(action, requestState)
  }



const validationOutput = await validateModalInput(reason, requestId, updateStatusResponse);

updateDatabaseAndAuditTrail(validationOutput)

if (validationOutput.status === "invalid"){
 return res.status(400).json(validationOutput)
}


if (validationOutput.status === "valid"){
  res.status(200).json(validationOutput)
}



});

 function actionTranslationTable(action, requestState) {

  if (action === "statusChangeToRequestReceived"){
   
    return requestState.requestReceived

  }else if (action === "statusChangeTosampleReceived") {
    
    return requestState.requestSampleReceived

  }else if (action === "statusChangeToSampleInProgress"){

    return requestState.requestInProgress
      

  
  }else if (action === "statusChangeToRequestComplete"){
     return requestState.requestComplete
  }

} 

async function validateModalInput (reason, requestId, updateStatusResponse){
    
if (!reason || reason === ""){
  return {
    ...updateStatusResponse,
  status: "invalid", 
  message: "No reason provided, please provide a reason"
  }

}else {
return{
...updateStatusResponse,
status: "valid",
message: "Reason updated Successfully",
reason : reason
}
}

return updateStatusResponse
}

app.post('/api/auditTrail', async (req,res)=> {

const requestId = req.body.requestId.requestId

console.log(requestId)

try{

  const databaseQuery = await db.query (
  `SELECT
     audit_log.*,
     users.full_name AS changed_by_name

     FROM audit_log
     LEFT JOIN users
     ON
      audit_log.changed_by = users.auth0_sub
      WHERE audit_log.request_Id = $1 

    ORDER BY audit_log.id ASC`,
    [requestId]

  )

  const serverResponse = databaseQuery.rows

  return res.status(200).json({
    success:true,
    message: "Audit trail retrieved successfully",
    auditTrail: serverResponse

  })

}catch (error){
  console.error(error)

  return res.status(500).json({
    success:false,
    message: "Unable to retrieve audit trail",
    error: error

  })

}


})

function checkFormComplete(formData){

let emptyKeys = []

 const formDataArrayConversion = Object.entries(formData.formData)

 formDataArrayConversion.forEach(([key,value]) => {

  if (typeof value !== "number" && value .split('') == ''){
    
    emptyKeys.push(key)

  }

 })



 if (emptyKeys.length >0 ){
  return {
    success: false,
    message: "Empty Fields Present in Communication log",
    emptyFields: emptyKeys
  }

 }else{
  return{
    success: true,
    message:"No empty fields present"

  }

 }
}

async function insertCommunicationLogIntoDb(formData, user){

  const communicationLogData = formData.formData

try{
  const dbQuery = await db.query (`INSERT INTO communication_log (patient_id, request_id, date_of_communication, time_of_communication, name_of_contact, communication_method, conversation_details, action_details, submitted_by)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
        RETURNING id`,
        [
        communicationLogData.patientId,
        communicationLogData.requestId,
        communicationLogData.date,
        communicationLogData.time,
        communicationLogData.contact_name,
        communicationLogData.communication_method,
        communicationLogData.conversation_details,
        communicationLogData.action_details,
        user
        
      ]

        );

        return{
          success:true,
          message: "Inserted communication log into db "
        }

      }catch(error){
        console.error(error)
        return{
          success:false,
          error: error

        }

  
}

}

app.post(`/api/communicationLog`, auth, async (req,res) => {
  const formData = req.body;
  const user = req.auth.sub


  if (formData){


    const formComplete = checkFormComplete(formData)


    if (formComplete.success){

      const checkCommunicationInsertedIntoDatabase = await insertCommunicationLogIntoDb(formData, user)

    

      if (checkCommunicationInsertedIntoDatabase.success){

      res.status(200).json({
        success: true,
        message:"Communication log inserted into database"

      })

    }else{
      res.status(500).json({
        success:false,
        error: checkCommunicationInsertedIntoDatabase.error

      })
    }



    }else{
        return res.status(400).json({
            success:false,
            message: "Fields are incomplete", 
            incompleteFields: formComplete.emptyFields
            

        })

    }


    }else{
        return res.status(400).json({
            success:false,
            message:"Form data not received",



        })

    }

/*
 

updateAuditLog(user, requestId)
    async function updateAuditLog (user, requestId){
      
      await db.query (`INSERT INTO audit_log (request_id, action, status_changed_from, status_changed_to, reason, changed_by)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id`,
        [
          requestId,
          "Communication Log Update",
          "Communication Log Update",
          "Communication Log Update",
          "System update",
          user
    

        ]
      
      );


    }

  res.json({
  Message: "Communication data received by server",
  

})

*/
})

async function checkDatabaseForCommunicationLog(communicationLogIdentifiers, userSub){

  try{

const databaseQuery= await db.query(`SELECT *
    FROM communication_log
    WHERE request_id = $1 AND patient_id = $2
    ORDER BY id ASC`,
    [communicationLogIdentifiers.requestId, communicationLogIdentifiers.patientId]
  )

  const result = databaseQuery.rows

  const retrieveSubmittedBy = await db.query(
    `SELECT full_name FROM users
    WHERE auth0_sub = $1`
  ,[userSub])

  const userResult = retrieveSubmittedBy.rows
  const submittedBy = userResult[0].full_name

 result.forEach(item => {
  if (item.submitted_by){
    item.submitted_by = submittedBy

  }

 })

  return{
    success:true,
    message: "Communication log retrieved successfully",
    communicationLog: result

  }

  }catch(error){
    console.error(error)
    return{
      success:false,
      error: error
    }

}

}
    
app.post(`/api/communicationLogRetrieval`, auth, async (req,res) => {

const communicationLogIdentifiers = req.body;

if (communicationLogIdentifiers){

  const checkDatabaseSearch = await checkDatabaseForCommunicationLog(communicationLogIdentifiers, req.auth.sub)

  if (checkDatabaseSearch.success){
    return res.status(200).json({
      success: true,
      message: "Communication log retrieved successfully",
      communicationLog: checkDatabaseSearch.communicationLog

    })

    }else{
      return res.status(500).json({
        success: false,
        message: "Unable to retrieve communication log",
        error: checkDatabaseSearch.error
      })
    }

  

  }

})




/*

const response = await db.query(`SELECT
     communication_log.*,
     users.full_name AS submitted_by

     FROM communication_log
     LEFT JOIN users
     ON
      communication_log.submitted_by = users.auth0_sub
      WHERE communication_log.request_Id = $1

    ORDER BY communication_log.id ASC`,
    [requestId]


  )

  res.json({
    response

  })
*/


// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

