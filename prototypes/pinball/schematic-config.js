// Every branch corresponds to a physical resistor-light bumper.
export const CIRCUIT_DURATION=1.3;
export const commonGround={x:300,y:970,terminal:[300,935]};
export const chargeNode=[300,915];
export const capacitorBody={x:300,y:165,width:90,height:126,positive:[282,242],negative:[318,242]};
export const schematicBranches=[
 {id:'bumper-left',ref:'1',color:'#91bfff',path:[[200,295],[140,295],[140,360],[95,360],[95,760],[230,760],[230,915],[300,915]],symbols:[['resistor',140,325,90]]},
 {id:'bumper-right',ref:'2',color:'#dab372',path:[[390,315],[450,315],[450,375],[505,375],[505,780],[370,780],[370,915],[300,915]],symbols:[['resistor',450,345,90]]},
 {id:'bumper-center',ref:'3',color:'#91bfff',path:[[300,445],[350,445],[350,500],[410,500],[410,750],[340,750],[340,915],[300,915]],symbols:[['resistor',350,475,90]]},
 {id:'hat-rack-rhythm',ref:'4',color:'#dab372',path:[[132,510],[80,510],[80,800],[210,800],[210,915],[300,915]],symbols:[['resistor',80,560,90]]},
 {id:'ur-in-trouble',ref:'5',color:'#91bfff',path:[[465,540],[510,540],[510,650],[548,650],[548,820],[390,820],[390,915],[300,915]],symbols:[['resistor',510,585,90]]},
 {id:'afterfall',ref:'6',color:'#dab372',path:[[300,625],[240,625],[240,680],[115,680],[115,850],[270,850],[270,915],[300,915]],symbols:[['resistor',240,652,90]]},
 {id:'bumper-upper-left',ref:'7',color:'#91bfff',path:[[140,175],[105,175],[105,265],[70,265],[70,915],[300,915]],symbols:[['resistor',105,225,90]]},
 {id:'bumper-upper-right',ref:'8',color:'#91bfff',path:[[450,225],[485,225],[485,315],[560,315],[560,915],[300,915]],symbols:[['resistor',485,275,90]]}
];
export const capacitorCircuit={
 input:[[300,915],[60,915],[60,260],[282,260],[282,242]],
 // One direct conductor from C1's negative terminal to the actual drain ground.
 output:[[318,242],[580,242],[580,935],[300,935]],
 junctions:[[230,915],[270,915],[300,915],[340,915],[370,915],[390,915],[300,935],[550,935]]
};
export const batteryCircuit={positive:[[550,886],[565,886],[565,75],[550,75]],negative:[[550,914],[550,935],[300,935]]};
