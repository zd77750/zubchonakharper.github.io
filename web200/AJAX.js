const test = [
    
    {"name": "Daniel",
     "age":24,
     "gender":"male"}
    
    {
     "name": "Sam",
     "age":23,
     "gender":"male"}

    ]
;
const person = JSON.parse(test);
const firstName = test.name;
let student = test[0];

document.getElementByID("firstButton")