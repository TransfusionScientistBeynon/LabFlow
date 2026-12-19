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

    setAuditTrailData(serverResponse.auditTrail)

    } catch (error) {
        console.error('Error retrieving audit trail data:', error);
    }

}

   function createAuditTrailTable() {
    if (auditTrailData && auditTrailData.length >0){
        console.log(auditTrailData, "this is audit data")

    let date = ""
    let wholeTime = ""
    let time = ""
    let formattedTime = ""
    let itemNo = 0;

    auditTrailData.forEach((item) => {

     date = item.changed_at.split("T")[0]
     wholeTime = item.changed_at.split("T")[1]
     time = wholeTime.split(":")
     formattedTime = `${time[0]}:${time[1]}`
     itemNo++

     item.number = itemNo

       
        console.log(date)
        console.log(wholeTime)
        console.log(time)
        console.log(formattedTime)
        console.log(itemNo)

        item.date = date
        item.time = formattedTime
      
    
    
    })

    return auditTrailData.map((item) => (
        <tbody>
        <tr key={item.id}>
            <td>{item.number}</td>
            <td>{item.action}</td>
            <td>{item.reason}</td>
            <td> {item.changed_by_name}</td>
            <td>  {item.date}</td>
            <td>  {item.time}</td>
        </tr>
        </tbody>
    ));
}else{
    return(
       <tr> <td colSpan={6}> No Audit Trail Data Available</td></tr>
    )
}
}

useEffect(() => {

   createAuditTrailTable();
},[auditTrailData]
)

return (
<>
    <div>

       <div id="sectionHeader" className="sectionHeader">
         <h2> Audit Trail </h2>
        <span> <p> View Audit Trail for this Request </p> </span>
        </div>

        <div className="tableRequest">

        <table className="requestsTable">
        <thead className="header">
        <tr>
            <th> Entry No </th>
            <th> Action </th>
            <th> Reason </th>
            <th> User </th>
            <th> Date</th>
            <th> Time</th>
        </tr>
        </thead>

        {createAuditTrailTable()}
        </table>
        </div>

    </div>

    
</>

)

}

export default Viewaudittrail;