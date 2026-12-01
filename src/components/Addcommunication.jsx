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

function validateFormFrontEnd(event){

     let name = event.target.name
     if (event.target.value === ''){
          

          console.log("This is the name", name)

          setFormErrors(
          previous => ({
          ...previous,
          [name]:true
          
          
          })

     )

}else{
     setFormErrors(
          previous => ({
          ...previous,
          [name]:false

          })

     )

}
}

const [formErrors, setFormErrors] = useState({


});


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

 const serverResponse = await response.json()

 console.log("This is the server response", serverResponse)

 if (serverResponse.incompleteFields){
     updateFormErrors(serverResponse.incompleteFields)

 }
}

useEffect(() =>{
} 

,[formErrors]

)

function updateFormErrors(backendIncompleteFields, frontEndFormData){

     let errors = {

     }



backendIncompleteFields.forEach(item => {
     errors[item] = true;

})
 
// I have to assign the new properties created with [item] with a value because otherwise it won't update the object.

setFormErrors (errors)


}

console.log("These are the form errors", formErrors)

function renderFormErrors(){

return(

     <p className="validation"> This field is required </p>

)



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
     <input id="communicationLogDate" type="date" name="date" value={formData.date} onChange={(event)=> { formHandler(event);
      validateFormFrontEnd(event)}}/>
     {formErrors.date ? renderFormErrors() : null}
     </div>

     

     
     
     <div id="time" className="communicationField">
     <label htmlFor="time"> <strong> Time of Communication: </strong>  </label> 
     <input id="communicationLogTime" type="time" name="time" value={formData.time} onChange={(event)=> { formHandler(event);
      validateFormFrontEnd(event)}}/> 
     {formErrors.time ? renderFormErrors() : null}
     </div>

     

     <div id="contactName" className="communicationField"> 
      <label htmlFor="communicationLogName"> <strong> Name of Contact: </strong> </label>
     <input id="communicationLogName" type="text" placeholder = "Please enter contact name..." name="contact_name" value={formData.contact_name} onChange={(event)=> { formHandler(event);
      validateFormFrontEnd(event)}}/>
     {formErrors.contact_name ? renderFormErrors() : null}
     </div>

     

     <div id="methodOfComs" className="communicationField">
     <label htmlFor="methodOfComs"> <strong> Communication Method: </strong>  </label>
          <select name="communication_method" value={formData.communication_method} onChange={(event)=> { formHandler(event);
      validateFormFrontEnd(event)}}>
               <option value=""> Please select </option>
               <option value="phone">  Phone call </option>
               <option value="email"> Email </option>
          </select>
          {formErrors.communication_method ? renderFormErrors() : null}
     </div>

     

     <div className="communicationField">
     <label htmlFor="communicationLogDetails"> <strong> Conversation Details: </strong> </label>
     <textarea id="communicationLogDetails" type="text" placeholder="Please provide conversation details..." value={formData.conversation_details} name="conversation_details" onChange={(event)=> { formHandler(event);
      validateFormFrontEnd(event)}}> </textarea>
     {formErrors.conversation_details ? renderFormErrors() : null}
     </div>

     

     <div id="actionFields" className="communicationField">
      <label htmlFor="communicationLogAction"> <strong>Action Details:</strong>  </label>

     <select id = "communicationLogAction" type="dropdown" placeholder = "Please enter planned actions from conversation..." value={formData.action_details} onChange={(event)=> { formHandler(event);
      validateFormFrontEnd(event)}} name="action_details"> 
          <option value =""> Please select </option>
          <option value="Check ETA of Results or XM"> Check ETA of Results/Crossmatch</option>
          <option value="Gave Clinical Information to Laboratory"> Give Clinical Information </option>
          <option value="Cancelled a Test or XM request"> Cancel Test or Crossmatch </option>
          <option value="Queried Results Provided"> Results Query </option>
          <option value="Other"> Other </option>
     </select>
     {formErrors.action_details ? renderFormErrors() : null}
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