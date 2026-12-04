import { useState, useEffect } from 'react';
import {getAuth0Token} from '../auth/auth.js';
import API_URL from '../services/api';

 import abidImage from '../assets/Images/abid-call.svg';
 import xmImage from '../assets/Images/abid-xm.svg'
 import elutionImage from '../assets/Images/Elution_Icon.svg'

 import requestReceived from '../assets/Images/sample-transport.svg'

import {Search} from 'lucide-react'

function Hospitaltable({currentPage, setCurrentPage, setViewFullRequest, setFullRequestData}){

const [hospitalRequests, setHospitalRequests] = useState('');
const [tableData, setTableData] = useState ('');
const [searchTerm, setSearchTerm] = useState('');
const [searchResults, setSearchResults] = useState(false)
const [fullRequestView, setFullRequestView] = useState({
    patientId : null ,
    requestId : null


});





async function searchHospitalOutstandingRequests(event){
    
    const functionToken = await getAuth0Token();

    console.log("This is the search term", searchTerm)




    const searchResults = await fetch(`${API_URL}/api/myHospitalsOustandingRequestSearch`,{ //this function uses the fetch API to send a POST request to the backend server at the specified URL. It sends the formData object as a JSON string in the request body, along with the appropriate headers to indicate that the content type is JSON.
    method:"POST",
    headers:{
        "Content-Type": "application/json",
        "Authorization": `Bearer ${functionToken}`

    },
     body: JSON.stringify({searchTerm})

    })

}

async function requestViewIdentifier(requestId, patientId){

    if (patientId !== null && requestId !== null ){
    setFullRequestView({patientId, requestId})

    console.log(patientId, "patient id")
    console.log(requestId, "request id")
    }

}

async function searchHospitalOutstandingRequests(event){

event.preventDefault();
    
    const functionToken = await getAuth0Token();

    console.log("This is the search term", searchTerm)




    const search = await fetch(`${API_URL}/api/myHospitalsOustandingRequestSearch`,{ //this function uses the fetch API to send a POST request to the backend server at the specified URL. It sends the formData object as a JSON string in the request body, along with the appropriate headers to indicate that the content type is JSON.
    method:"POST",
    headers:{
        "Content-Type": "application/json",
        "Authorization": `Bearer ${functionToken}`

    },
     body: JSON.stringify({searchTerm})

    })

    const result = await search.json()

    setSearchResults(result)

}

useEffect(() =>{
requestViewIdentifier()

},[] );

useEffect(() =>{


loadHospitalRequests();
async function loadHospitalRequests(){

const functionToken = await getAuth0Token();


if (currentPage === 'myRequests'){
    console.log("running")

   const response = await fetch(`${API_URL}/api/loadHospitalRequests`,{ //this function uses the fetch API to send a POST request to the backend server at the specified URL. It sends the formData object as a JSON string in the request body, along with the appropriate headers to indicate that the content type is JSON.
    method:"GET",
    headers:{
        "Content-Type": "application/json",
        "Authorization": `Bearer ${functionToken}`

    }
})

const result = await response.json();

console.log("This is load requests result", result)

setHospitalRequests(result);



}
}

}, [currentPage] );

useEffect(()=>{
    
 function renderHospitalRequestsTable() {

console.log("These are the hospital requests", hospitalRequests)


if (searchResults){

    


    return searchResults.SearchResults.map((item) => (
       <tr key={item.id} className="requestRow" onClick={() => requestViewIdentifier(item.id, item.patients_id)}>
      <td>{item.forename} {item.surname}</td>
      <td>{item.hospitalname}</td>
      <td> {item.testrequested === 'Antibody identification with phone call' ? (<img className="testReqImg" src={abidImage}/> ) : item.testrequested === "Antibody identification and crossmatch" ? (<img className="testReqImg" src={xmImage}/>) : item.testrequested === "Antibody identification and elution with phone call" ? (<img className="Elution_Image" src={elutionImage}/>) : null} </td>
      <td>{item.unitsrequired || 'N/A' }</td>
      <td>{item.daterequested} {item.timerequested}</td>
      <td>{item.request_status === 'Request Received' ? (<img className="testReqImg" src={requestReceived}/> ) : null } </td>
    </tr>
    
    )

    )

    return;

 }else if (hospitalRequests) {

   hospitalRequests.forEach((item) => {
    console.log(item.id, item.patients_id, "Charlie Look")

 });

  return hospitalRequests.map((item) => (

    
    <tr key={item.id} className="requestRow" onClick={() => requestViewIdentifier(item.id, item.patients_id)}>
      <td>{item.forename} {item.surname}</td>
      <td>{item.hospitalname}</td>
      <td> {item.testrequested === 'Antibody identification with phone call' ? (<img className="testReqImg" src={abidImage}/> ) : item.testrequested === "Antibody identification and crossmatch" ? (<img className="testReqImg" src={xmImage}/>) : item.testrequested === "Antibody identification and elution with phone call" ? (<img className="Elution_Image" src={elutionImage}/>) : null} </td>
      <td>{item.unitsrequired || 'N/A' }</td>
      <td>{item.daterequested} {item.timerequested}</td>
      <td>{item.request_status === 'Request Received' ? (<img className="testReqImg" src={requestReceived}/> ) : null } </td>
    </tr>

    
  ));


 }

}

console.log(renderHospitalRequestsTable(), "this is the table output")

setTableData(renderHospitalRequestsTable())

}, [hospitalRequests, searchResults]);

useEffect(()=>{

  loadFullRequestView()

  async function loadFullRequestView(){

    const functionToken = await getAuth0Token();

      if (fullRequestView.patientId != null && fullRequestView.requestId != null){
          console.log("full request clicked", fullRequestView)
          console.log("This is fullRequestView looook", fullRequestView)

           const fullRequestViewDbQuery = await fetch(`${API_URL}/api/getformData/fullRequestView`,{

            method:"POST",
            headers:{
            "Content-Type": "application/json",
            "Authorization": `Bearer ${functionToken}`

    },
     body: JSON.stringify({fullRequestView})

               })
               
        const response = await fullRequestViewDbQuery.json()
        console.log("This is the response, the response", response)
        console.log(response.requestRetrieved.request[0], "This is the response")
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
    <span id="outstanding_requests_header"> <h2> My Requests </h2> </span>
    <span id="outstanding_requests_para"> <p> View the progress of your hospital's requests </p> </span>
    </div>

<div id="hospitalRequestTable">


    <div id="hospitalSearchBar" className="searchBar">
    <form onSubmit={searchHospitalOutstandingRequests}>
    <input type="text" className="searchBarInput" placeholder="Search your hospital's outstanding requests..." onChange={(event) => { setSearchTerm(event.target.value);}}  /> <Search onClick={searchHospitalOutstandingRequests}/> <button type="submit" hidden /> 
    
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

            <tbody id="tableData"> 
                {tableData}
            </tbody>

        </table>

        
        
    </div>

</div>

</div>

</div>

</>
)

}


export default Hospitaltable;