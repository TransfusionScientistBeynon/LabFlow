import {getAuth0Token} from '../auth/auth.js';
import API_URL from '../services/api';
 import { useState, useEffect } from 'react';
 import type { Dispatch, SetStateAction } from "react";

type CommunicationLogProps = {
    currentPage: string;
    setCurrentPage: Dispatch<SetStateAction<string>>;
    patientId: number;
    requestId: number;

}





function Communicationlog({currentPage, setCurrentPage, patientId, requestId}: CommunicationLogProps ){

const [logData, setLogData] = useState<LogEntry[]>([]);

type LogEntry = {
    id: number,
    patient_id: number,
    request_id: number,
    date_of_communication: string,
    time_of_communication:string,
    communication_method:string,
    conversation_details:string,
    action_details:string,
    name_of_contact:string,
    submitted_by:string

}

type CommunicationLogResponse = {
    success: boolean;
    message: string;
    communicationLog: LogEntry[];
};

useEffect(() => {

    retrieveCommunicationLogs()

async function retrieveCommunicationLogs(){

    try{
    const token = await getAuth0Token();

    const response = await fetch (`${API_URL}/api/communicationLogRetrieval`, {
    
        method:"POST",
        headers:{
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`

    },

    body: JSON.stringify({patientId, requestId})

  })

  const serverResponse: CommunicationLogResponse = await response.json();

  setLogData(serverResponse.communicationLog);
    }catch(error){
        console.error("Error retrieving communication logs:", error);
    }
}
    
},[])

function renderCommunicationLogTable() {
    if (logData.length === 0) {
        return <tr><td colSpan={8}>No communication logs found.</td></tr>;
    }else{
        return logData.map((item) => (
            

            
                <tr key = {item.id}>

                <td> {item.date_of_communication.split("T")[0]} </td>
                <td> {item.time_of_communication} </td>
                <td> {item.name_of_contact} </td>
                <td> {item.communication_method}</td>
                <td> {item.conversation_details}</td>
                <td> {item.action_details} </td>
                <td> {item.submitted_by} </td>
                </tr>
            

        ));
    
    }
}




return (

<>
 
<div id="CommunicationLogContainer">

    <div id="sectionHeader" className="sectionHeader">
         <h2> Communication Log View </h2> 
    </div>

    <div id="communicationLogContainer" data-id="" className="tableRequest" >

        <table id="CommunicationLogTable" className="requestsTable">

        <thead className="header">
        

        <th> Date </th> 
                <th> Time </th>
                <th> Contact Name </th>
                <th> Communication Method </th>
                <th> Conversation Details </th>
                <th> Action Details </th>
                <th> Submitted By </th>

        

        </thead>

        
        {renderCommunicationLogTable()}

        </table>
    
    </div>

</div>


</>
)


}

export default Communicationlog;