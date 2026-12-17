import { useState, useEffect } from 'react';
import {getAuth0Token} from '../auth/auth.js';
import API_URL from '../services/api';

 import abidImage from '../assets/Images/abid-call.svg';
 import xmImage from '../assets/Images/abid-xm.svg'
 import elutionImage from '../assets/Images/Elution_Icon.svg'

 import requestReceived from '../assets/Images/sample-transport.svg'
 import sampleReceived from '../assets/Images/Sample_Received.svg'
 import sampleInProgress from '../assets/Images/testing-progress.svg'
 import complete from '../assets/Images/testing-complete.svg'


import {Search} from 'lucide-react'

function ReferralLabTable({currentPage, setCurrentPage, setViewFullRequest, setFullRequestData, fullRequestData}){

let tableKey=0;
const [hospitalRequests, setHospitalRequests] = useState('');
const [tableData, setTableData] = useState ('');
const [searchTerm, setSearchTerm] = useState('');
const [searchResults, setSearchResults] = useState(false)
const [fullRequestView, setFullRequestView] = useState({
    patientId : null ,
    requestId : null


});

const [filterStatus, setFilterStatus] = useState('Incomplete')

const sampleStatusImages = {
    "Request Received" : requestReceived,
    "Sample Received": sampleReceived,
    "Sample in Progress": sampleInProgress,
    "Completed": complete

}

useEffect(() => {


},[hospitalRequests, searchResults, currentPage, tableData, fullRequestData]);


function determineRequestStatus(requestStatus){
    return sampleStatusImages[requestStatus.trim()]
}

async function searchHospitalOutstandingRequests(event){
event.preventDefault();
setTableData('')    

const functionToken = await getAuth0Token();

const search = await fetch(`${API_URL}/api/tableRequestSearch`,{ //this function uses the fetch API to send a POST request to the backend server at the specified URL. It sends the formData object as a JSON string in the request body, along with the appropriate headers to indicate that the content type is JSON.
    method:"POST",
    headers:{
        "Content-Type": "application/json",
        "Authorization": `Bearer ${functionToken}`

    },
     body: JSON.stringify({searchTerm, filterStatus})

    })

    const result = await search.json()

    console.log(result, "This is result for fullRequestData")

    setSearchResults(result)

}



async function requestViewIdentifier(requestId, patientId){
console.log(requestId, patientId, "at request view identifier")

    if (patientId !== null && requestId !== null ){
    setFullRequestView({patientId, requestId})
    }

}

useEffect(() =>{

loadHospitalRequests();
async function loadHospitalRequests(){

const functionToken = await getAuth0Token();


if (currentPage === 'laboratoryWorkload'){
   

   const response = await fetch(`${API_URL}/api/loadReferralRequests`,{ //this function uses the fetch API to send a POST request to the backend server at the specified URL. It sends the formData object as a JSON string in the request body, along with the appropriate headers to indicate that the content type is JSON.
    method:"POST",
    headers:{
        "Content-Type": "application/json",
        "Authorization": `Bearer ${functionToken}`

    },
    body: JSON.stringify({filterStatus})
})

const result = await response.json();

setHospitalRequests(result);

}
}

}, [filterStatus, searchResults] );

useEffect(()=>{
    
 function renderHospitalRequestsTable() {

if (searchResults){


    return searchResults.SearchResults.map((item) => (
    <tbody>
    <tr key={tableKey++} className="requestRow" onClick={() => requestViewIdentifier(item.id, item.patients_id)}>
      <td>{item.forename} {item.surname}</td>
      <td>{item.hospitalname}</td>
      <td>{item.testrequested === 'Antibody identification with phone call' ? (<img className="testReqImg" src={abidImage}/> ) : item.testrequested === "Antibody identification and crossmatch" ? (<img className="testReqImg" src={xmImage}/>) : item.testrequested === "Antibody identification and elution with phone call" ? (<img className="Elution_Image" src={elutionImage}/>) : null} </td>
      <td>{item.unitsrequired || 'N/A' }</td>
      <td>{item.daterequested} {item.timerequested}</td>
      <td> <img src={determineRequestStatus(item.request_status)}/>  </td>
    </tr>
    </tbody>
    
    )
    
    )

    
 }else if (hospitalRequests) {
hospitalRequests.forEach((item) => {
 });

  return hospitalRequests.map((item) => (
    <tbody>
    <tr key={tableKey++} className="requestRow" onClick={() => requestViewIdentifier(item.id, item.patients_id)}>
      <td>{item.forename} {item.surname}</td>
      <td>{item.hospitalname}</td>
      <td> {item.testrequested === 'Antibody identification with phone call' ? (<img className="testReqImg" src={abidImage}/> ) : item.testrequested === "Antibody identification and crossmatch" ? (<img className="testReqImg" src={xmImage}/>) : item.testrequested === "Antibody identification and elution with phone call" ? (<img className="Elution_Image" src={elutionImage}/>) : null} </td>
      <td>{item.unitsrequired || 'N/A' }</td>
      <td>{item.daterequested} {item.timerequested}</td>
      <td><img src={determineRequestStatus(item.request_status)} alt="yeet"/>  </td>
    </tr>
    </tbody>
  ));


 }

}


setTableData(renderHospitalRequestsTable())



}, [hospitalRequests, searchResults]);

useEffect(()=>{

  loadFullRequestView()

  async function loadFullRequestView(){

    console.log("Function is running")

    const functionToken = await getAuth0Token();
    
      if (fullRequestView.patientId != null && fullRequestView.requestId != null){
         
        console.log(fullRequestView.patientId, "Patient id at loading")
        console.log(fullRequestView.requestId, "requestId At loading")

           const fullRequestViewDbQuery = await fetch(`${API_URL}/api/getformData/fullRequestView`,{

            method:"POST",
            headers:{
            "Content-Type": "application/json",
            "Authorization": `Bearer ${functionToken}`

    },
     body: JSON.stringify({fullRequestView})

               })
               
        const response = await fullRequestViewDbQuery.json()
        
        setFullRequestData(response.requestRetrieved.request[0])
        setViewFullRequest(true)
        setCurrentPage('fullRequestView')
          }
      
     }

},[fullRequestView])





return (

<>

<div className="hospitalViewContainer">


 <div className="hospitalViewContent" >


    
    <div className="sectionHeader">
    <span id="outstanding_requests_header"> <h2> Laboratory Workload </h2> </span>
    <span id="outstanding_requests_para"> <p> View your Laboratory's Outstanding Referrals </p> </span>
    </div>

<div id="hospitalRequestTable">


    <div id="hospitalSearchBar" className="searchBar">
    <form onSubmit={searchHospitalOutstandingRequests}>
    <input type="text" className="searchBarInput" placeholder="Search your hospital's outstanding requests..." onChange={(event) => { setSearchTerm(event.target.value);}}  /> <Search onClick={searchHospitalOutstandingRequests}/> <button type="submit" hidden />
    <select id="filterRequests" onChange={(event) => {setFilterStatus(event.target.value)}} >
        <option value="Incomplete"> Incomplete Requests </option>
        <option value="Request Received"> Request Received </option>
        <option value="Sample Received"> Sample Received </option>
        <option value="Sample in Progress"> Sample in Progress </option>
        <option value="Completed"> Complete </option>
        <option value="All Requests"> All Requests </option>
        
       
        
    </select>
    
    </form>
    </div>

    <div id="hospitalTable" className="tableRequest">
        <table id="requestsTable">
            <thead className = "header"> 
            <tr>
                <th id="nameHeader"> Patient name </th>
                <th id="hospitalHeader"> Hospital </th>
                <th id="investigationHeader"> Investigation required</th>
                <th id="noOfUnits"> No of units required </th>
                <th id="dateAndTimeRequired"> Date/Time Required </th>
                <th id="status"> Status </th>
            </tr>
            </thead>
                {tableData}
        </table>

        
        
    </div>

</div>

</div>

</div>

</>
)

}


export default ReferralLabTable;