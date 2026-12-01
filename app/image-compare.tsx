'use client';
import {useState} from 'react';

export default function ImageCompare(){
 const [position,setPosition]=useState(50);
 return <div className="compare" aria-label="Illustration: dieselbe Übungsklausur mit Note 5 und Note 1">
  <img className="compare-photo" src="/grade-before.png" alt="Illustrative Mathematikklausur mit Note 5"/>
  <div className="compare-after" style={{clipPath:`inset(0 ${100-position}% 0 0)`}}>
   <img className="compare-photo" src="/grade-after.png" alt="Illustrative Mathematikklausur mit Note 1"/>
  </div>
  <span className="compare-tag compare-tag-left">1</span><span className="compare-tag compare-tag-right">5</span>
  <div className="compare-line" style={{left:`${position}%`}}><span aria-hidden="true">‹ ›</span></div>
  <input type="range" min="0" max="100" value={position} onChange={e=>setPosition(Number(e.target.value))} aria-label="Bildvergleich verschieben" aria-valuetext={`${position} Prozent der besseren Klausur sichtbar`}/>
 </div>
}
