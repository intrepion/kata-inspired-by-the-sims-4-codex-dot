
class Vec {
 constructor(x=0,y=0,z=0){this.set(x,y,z);}
 set(x,y,z=0){Object.assign(this,{x,y,z});return this;}
 clone(){return new Vec(this.x,this.y,this.z);}
 copy(v){return this.set(v.x,v.y,v.z);}
 sub(v){return this.set(this.x-v.x,this.y-v.y,this.z-v.z);}
 length(){return Math.hypot(this.x,this.y,this.z);}
 distanceTo(v){return this.clone().sub(v).length();}
 normalize(){const d=this.length()||1;return this.set(this.x/d,this.y/d,this.z/d);}
 addScaledVector(v,s){return this.set(this.x+v.x*s,this.y+v.y*s,this.z+v.z*s);}
 setScalar(n){return this.set(n,n,n);}
 project(){return this;}
 lerp(v,a){return this.set(this.x+(v.x-this.x)*a,this.y+(v.y-this.y)*a,this.z+(v.z-this.z)*a);}
}
class Thing {
 children=[]; position=new Vec; rotation=new Vec; scale=new Vec(1,1,1); userData={}; shadow={mapSize:new Vec,camera:{}}; attributes={position:{count:1,getY:()=>0,getZ:()=>0,setY(){}}};
 constructor(g,m){this.geometry=g;this.material=m;}
 add(...a){this.children.push(...a);for(const obj of a)obj.parent=this;}
 clear(){this.children=[];}
 lookAt(...target){this.lookTarget=target;}
 updateProjectionMatrix(){}
 computeVertexNormals(){}
}
class Ray {
 ray={intersectPlane:(_p,v)=>globalThis.__testFloor ? v.set(...globalThis.__testFloor) : null};
 set(){}
 setFromCamera(){}
 intersectObjects(objects){
  const requested=globalThis.__testPick;
  if(!requested)return [];
  const group=requested.furniture?objects.find(o=>o.userData.object===requested.furniture)
   :objects.every(o=>!o.userData.object)?objects[requested.resident]:undefined;
  return group?[{object:group.children[0]??group}]:[];
 }
}
export class WebGLRenderer{
 domElement=globalThis.__testDOM(); shadowMap={};
 setPixelRatio(n){this.domElement.dpr=n;}
 setSize(w,h){this.domElement.dimensions=[w,h];}
 render(_scene,camera){this.domElement.drawn=(this.domElement.drawn??0)+1;this.domElement.camera={position:[camera.position.x,camera.position.y,camera.position.z],target:camera.lookTarget.slice(),width:camera.right-camera.left};}
}
export const Vector2=Vec,Vector3=Vec,Raycaster=Ray,MathUtils={clamp:(n,l,h)=>Math.max(l,Math.min(h,n))},DoubleSide=2,PCFSoftShadowMap=2,SRGBColorSpace='srgb';
export const Scene=Thing,Color=Thing,Fog=Thing,OrthographicCamera=Thing,PerspectiveCamera=Thing,HemisphereLight=Thing,DirectionalLight=Thing,Group=Thing,MeshStandardMaterial=Thing,Mesh=Thing,BoxGeometry=Thing,SphereGeometry=Thing,RingGeometry=Thing,MeshBasicMaterial=Thing,Plane=Thing,IcosahedronGeometry=Thing,CylinderGeometry=Thing,TorusGeometry=Thing,OctahedronGeometry=Thing,CapsuleGeometry=Thing,ConeGeometry=Thing,CircleGeometry=Thing;
