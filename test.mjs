import {pick,moods,voice,jokes} from './jokes.ts'
import assert from 'node:assert/strict'
for(const scene in jokes)for(const mood in moods)for(const v in voice){
 let prev=[]
 for(let i=0;i<50;i++){
 const next=pick(scene,v,prev,6,i,mood)
 assert.equal(new Set([...next,...prev]).size,6+prev.length)
 prev=next
 }
}
console.log('216 combinations passed')
