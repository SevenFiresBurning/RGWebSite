export const SETTINGS=Object.freeze({fixedStep:1/120,gravity:760,drag:.035,maxStep:.05,maxSubsteps:16,restitution:.8,cardRestitution:.48,cardTopRestitution:.28,cardUndersideSpeed:360,cardTopTravelSpeed:180,bumperKick:100,slingshotKick:180,flipperRise:14,flipperReturn:9,flipperAcceleration:300,hingeRollSpeed:80,flipperRestitution:.85,contactCooldown:.32,minimumApproach:65,comboWindow:2,maximumCombo:3,fullCircuitBonus:2500,threeBalls:3,cameraDeadZone:.18,cameraLookAhead:.12,cameraSmoothing:14});
export const POINTS=Object.freeze({rail:10,flipper:25,sling:25,bumper:50,game:100,changer:150,jukebox:200,wall:250,scores:500});
export const scaleFor=width=>Math.max(.36,Math.min(1,width/900));
export const launchSpeed=world=>Math.sqrt(2*world.gravity*(world.height+120))*1.16;
