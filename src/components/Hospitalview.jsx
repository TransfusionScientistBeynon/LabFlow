 import { useState, useEffect } from 'react';
 import {getAuth0Token} from '../auth/auth.js';

 import abidImage from '../assets/Images/abidcall.PNG';
 import xmImage from '../assets/Images/abidxmimprove.png'
 import elutionImage from '../assets/Images/Elution_Icon.png'

 import requestReceived from '../assets/Images/sampleInTransit.PNG'

 import API_URL from '../services/api';

 import Hospitaltable from './Hospitaltable';
 import Fullrequestview from './FullRequestview';


function Hospitalview({currentPage, setCurrentPage, userInfo, fullRequestData, setFullRequestData} ){

const [viewFullRequest, setViewFullRequest] = useState(false)



return(

<>

 <div>

    {!viewFullRequest &&
    <Hospitaltable currentPage={currentPage} setCurrentPage={setCurrentPage} setViewFullRequest={setViewFullRequest} setFullRequestData={setFullRequestData}/>
    }

    </div>

</>
)
    }

export default Hospitalview