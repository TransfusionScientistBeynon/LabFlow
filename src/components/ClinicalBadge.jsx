function ClinicalBadge({ label }) {

const greenBadge = 
["Stable",
"Neither",]



const redBadge= 
[ 
    "Unstable",
    "Bleeding",
    "Haemolysing",
]

const yellowBadge = 

[
"Request Received",
"Pending",
"Sample in Progress"
]


if (greenBadge.includes(label)){

    return (
        <span className={`badge badge-green`}>
            {label}
        </span>
    );

}

if (redBadge.includes(label)){
    return (
        <span className={`badge badge-red`}>
            {label}
        </span>
    );

}

if (yellowBadge.includes(label))

     return (
        <span className={`badge badge-yellow`}>
            {label}
        </span>
    );


}

export default ClinicalBadge;