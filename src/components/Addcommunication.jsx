import { useState, useEffect } from 'react';

function Addcommunication({communicationLog, setCommunicationLog}){

console.log(setCommunicationLog, "Set commu")
console.log(communicationLog, "commu log")

function closeCommunicationLog(){
    setCommunicationLog (false)

}





return (
     <>

     <div className="communicationLogContainer">

     <div className="communicationLogForm">
     
     <div id="date" className="communicationField">
     <label htmlFor="date"> <strong> Date of communication: </strong> </label> 
     <input id="communicationLogDate" type="date"/>
     </div>
     
     <div id="time" className="communicationField">
     <label htmlFor="time"> <strong> Time of communication: </strong>  </label> 
     <input id="communicationLogTime" type="time"/> 
     </div>

     <div id="contactName" className="communicationField"> 
      <label htmlFor="communicationLogName"> <strong> Name of Contact: </strong> </label>
     <input id="communicationLogName" type="text" placeholder = "Please enter contact name..." />
     </div>

     <div id="methodOfComs" className="communicationField">
     <label htmlFor="methodOfComs"> <strong> Communication Method: </strong>  </label>
          <select>
               <option value="phone">  Phone call </option>
               <option value="email"> Email </option>
          </select>
     </div>

     <div className="communicationField">
     <label htmlFor="communicationLogDetails"> <strong> Conversation Details: </strong> </label>
     <textarea id="communicationLogDetails" type="text" placeholder="Please provide conversation details..."></textarea>
     </div>

     <div id="actionFields" className="communicationField">
      <label htmlFor="communicationLogAction"> <strong>Action Details:</strong>  </label>

     <select id = "communicationLogAction" type="dropdown" placeholder = "Please enter planned actions from conversation..."> 
          <option value =""> Please Select </option>
          <option value="ask_eta"> Check ETA of Results/Crossmatch</option>
          <option value="give_clinical_info"> Give Clinical Information </option>
          <option value="cancel_test"> Cancel Test or Crossmatch </option>
          <option value="query_results"> Results Query </option>
          <option value="Other"> Other </option>
     </select>
     </div>

     </div>


     <div id="communicationActions" class="communicationActions">               
     <button className="saveCommunication" value="saveComs"> Save Communication 💾 </button> <button value="Close" className="cancelCommunication" onClick={closeCommunicationLog}> Close </button>
     </div>

     </div>

    
            
     
    



</>
)


}

export default Addcommunication;