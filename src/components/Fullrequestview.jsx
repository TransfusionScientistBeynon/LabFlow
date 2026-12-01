
import { useState, useEffect } from 'react';
import Addcommunication from './Addcommunication';
import Communicationlog from './Communicationlog';

import ClinicalBadge from './ClinicalBadge'

import {
    Hospital,
    UserRound,
    HeartPulse,
    ClipboardList,
} from 'lucide-react';



function Fullrequestview(fullRequestData){



console.log("This is full request Data", fullRequestData.fullRequestData)

const fullRequestInformation = fullRequestData.fullRequestData

const [communicationLog, setCommunicationLog] = useState(false)

const [viewCommunications, setViewCommunications] = useState(false);

const [fullRequestView, setFullRequestView] = useState(true)


function openCommunicationLog(){
    setCommunicationLog(true)

}

function closeCommunicationLog(){
    setCommunicationLog(false)

}

function openCommunicationView(){
    setViewCommunications(true)
    closeFullRequestView()
}

function closeFullRequestView(){
    setFullRequestView(false)
    
}


return (

     <>

<div>

       <div id="sectionHeader" className="sectionHeader">
         <h2> Full Request View </h2>
        <span> <p> View Request Details and Log Communications </p> </span>

    </div>


    <div id="actionButtons">
        <button className="actionsButton" onClick={!communicationLog ? openCommunicationLog : closeCommunicationLog}> Add Communication Entry </button>
        <button id="communicationLogButton" type="button" value="View Communication Log" className="actionsButton" onClick={openCommunicationView}> Communication Log </button>
        <button id="auditTrailButton" type="button" value="Audit Trail View" className="actionsButton"> Audit Trail </button>     
    </div>

    {communicationLog && <Addcommunication setCommunicationLog={setCommunicationLog} communicationLog = {communicationLog} fullRequestData = {fullRequestData}/>}

    {viewCommunications && <Communicationlog patientId={fullRequestData.fullRequestData.patients_id} requestId={fullRequestData.fullRequestData.id}/>}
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
        </div>

        </div>


    </div>

    <div id="footer" className="footer">

    </div>

</div>



</>
)

}

export default Fullrequestview;