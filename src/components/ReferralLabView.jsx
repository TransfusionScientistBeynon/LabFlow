 import { useState, useEffect } from 'react';
 import {getAuth0Token} from '../auth/auth.js';

 import abidImage from '../assets/Images/abidcall.PNG';
 import xmImage from '../assets/Images/abidxmimprove.png'
 import elutionImage from '../assets/Images/Elution_Icon.png'

 import requestReceived from '../assets/Images/sampleInTransit.PNG'

 import API_URL from '../services/api';

 import Fullrequestview from '../components/Fullrequestview';
 import ReferralLabTable from './ReferralLabTable';


 


function ReferralLabView({currentPage, setCurrentPage, userInfo, fullRequestData, setFullRequestData, viewFullRequest, setViewFullRequest} ){

console.log(setViewFullRequest, "This is setViewFullRequest in ReferralLabView")

console.log(viewFullRequest, "State of viewFullRequest at referralLabView")

console.log(fullRequestData, "state of fullRequestData")



return(

<>

 <div>

    {!viewFullRequest &&
    <ReferralLabTable currentPage={currentPage} setCurrentPage={setCurrentPage} setViewFullRequest={setViewFullRequest} setFullRequestData={setFullRequestData} fullRequestData={fullRequestData}/>
    }

    {viewFullRequest && fullRequestData && (
    <Fullrequestview fullRequestData={fullRequestData} userInfo={userInfo} />
    )}

    </div>



</>
)
    }

export default ReferralLabView