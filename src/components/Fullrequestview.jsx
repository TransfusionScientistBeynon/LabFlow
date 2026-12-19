
import { useState, useEffect } from 'react';
import Addcommunication from './Addcommunication';
import Communicationlog from './Communicationlog';
import Fullrequestviewdata from './Fullrequestviewdata';
import Viewaudittrail from './Viewaudittrail';

import ClinicalBadge from './ClinicalBadge'

import {
    Hospital,
    UserRound,
    HeartPulse,
    ClipboardList,
} from 'lucide-react';



function Fullrequestview({fullRequestData, userInfo}){
console.log(userInfo, "This is info at fullRequestView not data")


console.log("This is full request Data", fullRequestData)

const fullRequestInformation = fullRequestData

const [communicationLog, setCommunicationLog] = useState(false)

const [viewCommunications, setViewCommunications] = useState(false);

const [fullRequestView, setFullRequestView] = useState(true)

const [auditTrailView, setAuditTrailView] = useState(false)



function communicationLogButtonHandler(){
    if (communicationLog){
        setCommunicationLog(false)
        
    }else{
        setCommunicationLog(true)
        setViewCommunications(false)
        setAuditTrailView(false)
        setFullRequestView(false)

    }

}



function communicationViewButtonHandler(){

     if (!viewCommunications){
        setViewCommunications(true)
        setFullRequestView(false)
        setAuditTrailView(false)
        setCommunicationLog(false)

    }else{
        setViewCommunications(false);
        openFullRequestView()

    }
    
    
}

function auditTrailButtonHandler(){

    if (auditTrailView){
        setAuditTrailView(false)

    }else{
    setAuditTrailView(true)
    setFullRequestView(false)
    setViewCommunications(false)
    setCommunicationLog(false)

    }

}

useEffect(() => {


},[viewCommunications]
)



return (

     <>

<div>

       <div id="sectionHeader" className="sectionHeader">
         <h2> Full Request View </h2>
        <span> <p> View Request Details and Log Communications </p> </span>

    </div>


    <div id="actionButtons">
        <button className="actionsButton" onClick={communicationLogButtonHandler}> Add Communication Entry </button>

        <button id="communicationLogButton" type="button" value="View Communication Log" className="actionsButton" onClick={communicationViewButtonHandler}> Communication Log </button>
        <button id="auditTrailButton" type="button" value="Audit Trail View" className="actionsButton" onClick={auditTrailButtonHandler}> Audit Trail </button>     
    </div>

    {communicationLog && <Addcommunication setCommunicationLog={setCommunicationLog} communicationLog = {communicationLog} fullRequestData = {fullRequestData}/>}

    {viewCommunications && <Communicationlog patientId={fullRequestData.patients_id} requestId={fullRequestData.id}/>}
    

    {!viewCommunications && !auditTrailView && !communicationLog && <Fullrequestviewdata fullRequestInformation={fullRequestInformation} userInfo={userInfo}/>} 

    {auditTrailView && <Viewaudittrail requestId={fullRequestInformation.id} />}

    
    </div>



</>
)

}

export default Fullrequestview;