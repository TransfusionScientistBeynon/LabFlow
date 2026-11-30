import { useState, useEffect } from 'react';
 import {getAuth0Token} from '../auth/auth.js';
  import API_URL from '../services/api';

function Addcommunication({communicationLog, setCommunicationLog, fullRequestData}){

     console.log("This is the full request", fullRequestData)

     let today = new Date().toLocaleDateString('EN-CA') //used Canadian English as format is YYYY/MM/DD which is required by JS for default value
     let time = new Date().toLocaleTimeString('EN-gb').slice(":", 5)

     console.log(time)

   
const [formData, setFormData] = useState({
     patientId: fullRequestData.fullRequestData.patients_id,
     requestId: fullRequestData.fullRequestData.id,
     date: today,
     time: time,
     contact_name:"",
     communication_method:"",
     conversation_details:"",
     action_details:""


})


function formHandler(event){
     

     const name = event.target.name
     const value = event.target.value

     setFormData (previous => ({
          ...previous,
     [name]:value

     })

     

)
}

useEffect(() =>{
} 

,[formData]

)

async function submitCommunication(){

     const token = await getAuth0Token();

     const response = await fetch(`${API_URL}/api/communicationLog`,{
           method:"POST",
    headers:{
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`

    },

    body: JSON.stringify({formData})
     })

}



function closeCommunicationLog(){
    setCommunicationLog (false)

}





return (
     <>

     <div className="communicationLogContainer">

     <div className="communicationLogForm">
     
     <div id="date" className="communicationField">
     <label htmlFor="date"> <strong> Date of Communication: </strong> </label> 
     <input id="communicationLogDate" type="date" name="date" value={formData.date} onChange={(event)=> formHandler(event)}/>
     </div>
     
     <div id="time" className="communicationField">
     <label htmlFor="time"> <strong> Time of Communication: </strong>  </label> 
     <input id="communicationLogTime" type="time" name="time" value={formData.time} onChange={(event)=> formHandler(event)}/> 
     </div>

     <div id="contactName" className="communicationField"> 
      <label htmlFor="communicationLogName"> <strong> Name of Contact: </strong> </label>
     <input id="communicationLogName" type="text" placeholder = "Please enter contact name..." name="contact_name" value={formData.contact_name} onChange={(event)=> formHandler(event)}/>
     </div>

     <div id="methodOfComs" className="communicationField">
     <label htmlFor="methodOfComs"> <strong> Communication Method: </strong>  </label>
          <select name="communication_method" value={formData.communication_method} onChange={(event)=> formHandler(event)}>
               <option value=""> Please select </option>
               <option value="phone">  Phone call </option>
               <option value="email"> Email </option>
          </select>
     </div>

     <div className="communicationField">
     <label htmlFor="communicationLogDetails"> <strong> Conversation Details: </strong> </label>
     <textarea id="communicationLogDetails" type="text" placeholder="Please provide conversation details..." value={formData.conversation_details} name="conversation_details" onChange={(event)=> formHandler(event)}> </textarea>
     </div>

     <div id="actionFields" className="communicationField">
      <label htmlFor="communicationLogAction"> <strong>Action Details:</strong>  </label>

     <select id = "communicationLogAction" type="dropdown" placeholder = "Please enter planned actions from conversation..." value={formData.action_details} onChange={(event)=> formHandler(event)} name="action_details"> 
          <option value =""> Please select </option>
          <option value="ask_eta"> Check ETA of Results/Crossmatch</option>
          <option value="give_clinical_info"> Give Clinical Information </option>
          <option value="cancel_test"> Cancel Test or Crossmatch </option>
          <option value="query_results"> Results Query </option>
          <option value="Other"> Other </option>
     </select>
     </div>

     </div>


     <div id="communicationActions" className="communicationActions">               
     <button className="saveCommunication" value="saveComs" onClick={submitCommunication}> Save Communication 💾 </button> <button value="Close" className="cancelCommunication" onClick={closeCommunicationLog}> Close </button>
     </div>

     </div>

    
            
     
    



</>
)


}

export default Addcommunication;