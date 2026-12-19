
import { useState, useEffect } from 'react';
import ClinicalBadge from './ClinicalBadge'
import API_URL from '../services/api';
import {retrieveUserInfo} from '../services/userInfoService';

import {
    Hospital,
    UserRound,
    HeartPulse,
    ClipboardList,
} from 'lucide-react';
import { getAuth0Token } from '../auth/auth';

type fullRequestInformationProps = {

    fullRequestInformation:{
    id : number,
    forename: string,
    surname: string,
    date_of_birth: string,
    hospital_number: string,
    nhs_number: string,
    patientstability: string,
    bleedingorhaemolysing:string,
    clinicaldetails: string,
    patienttransfusedinlastthreemonths:string,
    transfusiondate: string,
    hospitalname : string,
    laboratorycontactnumber: string,
    abogroup: string,
    serologicalresults: string,
    dateofsamplearrival: string,
    timeofsamplearrival: string,
    sampletransportmethod: string,
    testrequested: string,
    daterequested: string,
    timerequested: string,
        request_status: string,

    }

}


function Fullrequestviewdata({userInfo, fullRequestInformation} : {userInfo:any;} & fullRequestInformationProps) {
console.log(userInfo)
const requestId = fullRequestInformation.id
const patientId = fullRequestInformation.patients_id



determineStatusUpdateButton()
function determineStatusUpdateButton(){
    console.log(userInfo, "UserInfo at function...")
    if (userInfo.job_role.includes("BMS-ReferralLab")){
    
    const statuses = ["Request Received", "Sample Received", "Sample in Progress", "Completed"]

    const orderOfStatusTransition = ["Request Received", "Sample Received", "Sample in Progress", "Completed"]

    const userActions = ["Receipt Sample", "Start Testing", "Finish Testing"]

    const statusToReturn = statuses.findIndex((item)=> {
        return item === fullRequestInformation.request_status

    })

    console.log("This is status to return", statusToReturn)

    if (statusToReturn !== 3){
        return(
            <button className="button" type="submit" onClick={()=> submitStatusChange(userActions[statusToReturn])}> {userActions[statusToReturn]} </button>
        )  
    }
        

    }

    

}

    async function submitStatusChange(userAction){
        const token = await getAuth0Token()

        console.log("This is the users action", userAction)
        const statusChangeUpdate = await fetch(`${API_URL}/api/validateStatusChange`, {

            method:"POST",
    headers:{
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`

    },
     body: JSON.stringify({userAction, requestId, patientId})

    })

    const serverResponse = await statusChangeUpdate.json()
    console.log(serverResponse, "Response of server")

    if (serverResponse.success){
       window.location.reload()

    }
    }

    console.log("This is my info" , fullRequestInformation.request_status)

    const requestInfo = fullRequestInformation
    return(
    <>

      <div id="fullRequestContainer">
      
          
              <div className="card">
              
              <div id="cardHeader" className="cardHeader">
                  <h3> <UserRound /> Patient Demographics</h3>
                  
              </div>
      
              <div id="cardContent" className="cardContent">
                 <strong> Forename: </strong>
                  <p> {fullRequestInformation.forename} </p>  
                  <strong> Surname: </strong> 
                  <p> {fullRequestInformation.surname} </p>
                 <strong> Date of Birth: </strong> 
                 <p> {fullRequestInformation.date_of_birth.split("T")[0]} </p>
                  <strong> Hospital Number: </strong> <p> {fullRequestInformation.hospital_number} </p>
                  <strong> NHS Number: </strong> 
                  <p> {fullRequestInformation.nhs_number} </p>
                 </div>
      
              </div>
              
              
              <div id="clinicalInformation" className="card">
      
              <div id="cardHeader" className="cardHeader">
                  <h3> <HeartPulse /> Clinical Information </h3>
              </div>
      
              <div id="cardContent" className="cardContent">
      
               
          
          <strong> Patient Stability: </strong> 
      
          <p><ClinicalBadge label={fullRequestInformation.patientstability}> 
      
          </ClinicalBadge>
      
          </p>
              
              <strong> Bleeding or Haemolysing: </strong> 
              <p> <ClinicalBadge label={fullRequestInformation.bleedingorhaemolysing}/></p>
              <strong> Clinical Details: </strong> 
              <p> {fullRequestInformation.clinicaldetails}</p>
              <strong> Has patient been transfused in the last three months: </strong> 
              <p>{fullRequestInformation.patienttransfusedinlastthreemonths}</p>
              <strong> Date transfused in the last three months: </strong> 
              <p> {fullRequestInformation.transfusiondate}</p>
      
              </div>
      
              </div>
      
              <div id="hospitalInformation" className="card">
      
              <div id="cardHeader" className="cardHeader">
              <h3> <Hospital /> Hospital Information </h3>
              </div>
      
              <div id="cardContent" className="cardContent">
                 <strong> Hospital: </strong>
                  <p>{fullRequestInformation.hospitalname}</p>
                 <strong> Laboratory Contact Number: </strong>
                  <p>{fullRequestInformation.laboratorycontactnumber}</p>
                 <strong> ABO Group:  </strong> 
                 <p>{fullRequestInformation.abogroup} </p>
                 <strong> Serological Results: </strong> 
                 <p> {fullRequestInformation.serologicalresults} </p>
                     <strong> Expected Date of Sample Arrival: </strong>
                  <p>{fullRequestInformation.dateofsamplearrival}</p>
                 <strong> Expected Time of Sample Arrival: </strong>
                  <p>{fullRequestInformation.timeofsamplearrival}</p>
                 <strong> Sample Transport Method: </strong>
                  <p>{fullRequestInformation.sampletransportmethod}</p>
                
              </div>
      
               </div>
      
              
              <div id="testRequestInformation" className="card">
              
              <div id="cardHeader" className="cardHeader">
              <h3> <ClipboardList /> Test Request Information </h3>
              </div>
      
              <div id="cardContent" className="cardContent">
                  <strong> Test Requested: </strong>
                   <p>{fullRequestInformation.testrequested}</p>
                 <strong> Date Test Required For: </strong>
                  <p>{fullRequestInformation.daterequested}</p>
                 <strong> Time Test Required For: </strong>
                 <p> {fullRequestInformation.timerequested}</p>
                 <strong> Current Status of Request</strong>
                 <p> <ClinicalBadge label={fullRequestInformation.request_status}> </ClinicalBadge></p>
                  {determineStatusUpdateButton()} 
              </div>
      </div>

    </div>
    
    </>

    )
}

export default Fullrequestviewdata;