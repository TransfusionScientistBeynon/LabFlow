import { useState, useEffect } from 'react';
import API_URL from '../services/api';
import {getAuth0Token} from '../auth/auth.js';



function Viewaudittrail(requestId) {

const [auditTrailData, setAuditTrailData] = useState(false);

console.log("This is the", requestId)

useEffect(() => {
    retrieveAuditTrailData();

},[requestId]
)

async function retrieveAuditTrailData(){

    const token = getAuth0Token();

    try{
        const response = await fetch(`${API_URL}/api/auditTrail`, {

        method:"POST",
        headers:{
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({requestId})
        })

    const serverResponse = await response.json();
    console.log("This is the server response", serverResponse)

    setAuditTrailData(serverResponse.auditTrailData)

    } catch (error) {
        console.error('Error retrieving audit trail data:', error);
    }

}


function createAuditTrailTable(auditTrailData) {
    return auditTrailData.map((item) => (
        <tr key={item.id}>
            <td>{item.requestId}</td>
            <td>{item.action}</td>
            <td>{item.reason}</td>
            <td> {item.changed_by}</td>
            <td> {item.changed_at} </td>

        </tr>
    ));
}

return (
<>
    
       <div id="sectionHeader" className="sectionHeader">
         <h2> Audit Trail </h2>
        <span> <p> View Audit Trail for this Request </p> </span>

    </div>
</>

)

}

export default Viewaudittrail;