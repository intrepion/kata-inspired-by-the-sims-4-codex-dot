import a from 'node:assert/strict';
export {it,test,describe} from 'node:test';
const match=(actual,expected)=>{
 if(expected && typeof expected==='object' && !Array.isArray(expected)){for(const [k,v] of Object.entries(expected))match(actual[k],v);}
 else a.deepEqual(actual,expected);
};
export const expect=x=>({
 toBe:y=>a.ok(Object.is(x,y)), toEqual:y=>a.deepEqual(x,y),
 toBeGreaterThan:y=>a.ok(x>y), toBeLessThan:y=>a.ok(x<y),
 toBeCloseTo:(y,d=2)=>a.ok(Math.abs(x-y)<0.5*10**-d),
 toHaveLength:y=>a.equal(x.length,y),toMatchObject:y=>match(x,y)
});
