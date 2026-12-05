// Visual wiring only. IDs connect existing physical collisions to their branches.
export const CIRCUIT_DURATION=1.3;
export const commonGround={x:300,y:945,terminal:[300,915]};
export const schematicBranches=[
 {id:'bumper-left',ref:'01',color:'#91bfff',path:[[200,295],[140,295],[140,360],[95,360],[95,760],[230,760],[230,915],[300,915]],symbols:[['switch',170,295,0],['resistor',95,500,90],['lamp',95,700,90]]},
 {id:'bumper-right',ref:'02',color:'#dab372',path:[[390,315],[450,315],[450,375],[505,375],[505,780],[370,780],[370,915],[300,915]],symbols:[['switch',420,315,0],['capacitor',505,480,90],['lamp',505,720,90]]},
 {id:'bumper-center',ref:'03',color:'#91bfff',path:[[300,445],[350,445],[350,500],[410,500],[410,750],[340,750],[340,915],[300,915]],symbols:[['switch',325,445,0],['relay',410,610,90],['lamp',410,700,90]]},
 {id:'hat-rack-rhythm',ref:'04',color:'#dab372',path:[[132,510],[80,510],[80,800],[210,800],[210,915],[300,915]],symbols:[['switch',106,510,0],['diode',80,610,90],['resistor',80,720,90],['lamp',150,800,0]]},
 {id:'ur-in-trouble',ref:'05',color:'#91bfff',path:[[465,540],[510,540],[510,650],[548,650],[548,820],[390,820],[390,915],[300,915]],symbols:[['switch',487,540,0],['resistor',548,710,90],['capacitor',548,780,90],['lamp',450,820,0]]},
 {id:'afterfall',ref:'06',color:'#dab372',path:[[300,625],[240,625],[240,680],[115,680],[115,850],[270,850],[270,915],[300,915]],symbols:[['switch',270,625,0],['relay',175,680,0],['diode',115,770,90],['lamp',210,850,0]]}
];
