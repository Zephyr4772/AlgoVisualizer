// algorithms_learn.js
// Learner helpers: pseudocode, presets, mapping heuristics fallback, heap SVG and custom-array parsing.

const learner = (function(){
  const pseudocodeMap = {
    bubble: [
      "for i from 0 to n-1",
      "  for j from 0 to n-i-2",
      "    if a[j] > a[j+1] then swap"
    ],
    selection: [
      "for i from 0 to n-1",
      "  min = i",
      "  for j from i+1 to n-1",
      "    if a[j] < a[min] then min = j",
      "  swap a[i], a[min]"
    ],
    insertion: [
      "for i from 1 to n-1",
      "  key = a[i]",
      "  j = i-1",
      "  while j >= 0 and a[j] > key",
      "    shift a[j] to a[j+1]",
      "    j = j-1",
      "  a[j+1] = key"
    ],
    merge: [
      "if size <= 1 return",
      "split array into left and right",
      "recursively sort left and right",
      "merge left and right back together"
    ],
    quick: [
      "choose pivot (e.g. last element)",
      "partition array around pivot",
      "recursively sort left and right partitions"
    ],
    heap: [
      "build max-heap from array",
      "swap root with last element",
      "heapify reduced heap"
    ],
    shell: [
      "set gap = n/2",
      "while gap > 0",
      "  perform insertion sort with gap",
      "  gap = gap/2"
    ]
  };

  const presets = {
    bubble: [
      [5,3,8,1],
      [3,2,1,4,5],
      [6,5,4,3,2,1],
      [2,7,4,1,9,3,5]
    ],
    selection: [
      [4,2,9,1,7],
      [10,5,2,8,1],
      [7,3,5,1],
      [6,2,9,4,7,1]
    ],
    insertion: [
      [2,1,3,5,4],
      [9,7,5,3,1],
      [4,2,8,1],
      [1,2,3,4]
    ],
    merge: [
      [8,3,7,1,2,6],
      [5,2,4,7,1,3],
      [9,1,8,2,3],
      [12,4,7,3,11]
    ],
    quick: [
      [7,2,1,6,8,5],
      [3,6,2,7,5],
      [10,7,8,3,2],
      [9,4,6,2,7,1]
    ],
    heap: [
      [4,10,3,5,1],
      [9,4,7,1,2,3],
      [8,5,3,2,9,1],
      [15,6,9,3,1,12]
    ],
    shell: [
      [8,5,3,1,9,2],
      [9,7,6,5,3],
      [12,10,7,5,3],
      [11,5,8,2,9,4]
    ]
  };

  let stepToLineMap = {};

  function getPseudocode(algoId){
    return pseudocodeMap[algoId] ? pseudocodeMap[algoId].slice() : pseudocodeMap['bubble'].slice();
  }

  // improved mapping: prefer direct pseudocodeLine from actions if present, else heuristics
  function preparePseudocodeMap(algoId, actions){
    const map = {};
    if(!actions || actions.length===0){ stepToLineMap = map; return; }

    for(let i=0;i<actions.length;i++){
      const act = actions[i];
      if(act && act.pseudocodeLine !== undefined){ map[i] = act.pseudocodeLine; continue; }
      // fallback heuristics (same as before but slightly refined)
      const t = act.type;
      if(algoId === 'bubble'){
        if(t==='compare') map[i]=1;
        else if(t==='swap') map[i]=2;
        else map[i]=0;
      } else if(algoId==='selection'){
        if(t==='compare') map[i]=2;
        else if(t==='swap') map[i]=4;
        else map[i]=0;
      } else if(algoId==='insertion'){
        if(t==='compare') map[i]=3;
        else if(t==='overwrite') map[i]=4;
        else if(t==='insert') map[i]=6;
        else map[i]=0;
      } else if(algoId==='merge'){
        if(t==='overwrite') map[i]=3;
        else if(t==='compare') map[i]=2;
        else map[i]=0;
      } else if(algoId==='quick'){
        if(t==='pivot') map[i]=0;
        else if(t==='compare') map[i]=1;
        else if(t==='swap') map[i]=1;
        else map[i]=0;
      } else if(algoId==='heap'){
        if(t==='buildHeap') map[i]=0;
        else if(t==='swap'){
          const idxs = act.indices||[];
          if(idxs.includes(0)) map[i]=1; else map[i]=2;
        } else map[i]=0;
      } else if(algoId==='shell'){
        if(t==='compare') map[i]=1;
        else if(t==='overwrite' || t==='insert') map[i]=2;
        else map[i]=0;
      } else {
        map[i]=0;
      }
    }

    stepToLineMap = map;
  }

  function getPseudocodeLineForStep(stepIndex){
    if(stepToLineMap && stepToLineMap[stepIndex] !== undefined) return stepToLineMap[stepIndex];
    return null;
  }

  function describeAction(action, i){
    if(!action) return '';
    const t = action.type || '';
    const idxs = action.indices || [];
    if(t === 'init') return `Initial array: [${action.snapshot.join(', ')}]`;
    if(t === 'compare'){
      const a = action.snapshot[idxs[0]], b = action.snapshot[idxs[1]];
      return `Compare index ${idxs[0]} (value ${a}) with index ${idxs[1]} (value ${b}).`;
    }
    if(t === 'swap'){
      const a = action.snapshot[idxs[0]], b = action.snapshot[idxs[1]];
      return `Swapped indices ${idxs[0]} and ${idxs[1]}. Values now: ${a}, ${b}.`;
    }
    if(t === 'overwrite'){
      return `Overwrote index ${idxs[0]} with a new value.`;
    }
    if(t === 'insert'){
      return `Inserted value at index ${idxs[0]}.`;
    }
    if(t === 'pivot'){
      return `Pivot chosen at index ${idxs[0]} (value ${action.snapshot[idxs[0]]}).`;
    }
    if(t === 'buildHeap'){
      return `Start building max-heap from array.`;
    }
    if(t === 'gap'){
      return `New gap set: ${action.indices && action.indices[0] ? action.indices[0] : 'gap'}.`;
    }
    return `Performed ${t} at step ${i}.`;
  }

  // tiny heap svg generator
  function heapTreeSVGFromArray(arr, highlightIndices=[]){
    const n = arr.length;
    const levels = Math.floor(Math.log2(n)) + 1;
    const width = 360, height = Math.min(260, levels * 70);
    const nodes = [];
    for(let i=0;i<n;i++){
      const level = Math.floor(Math.log2(i+1));
      const indexInLevel = i - (2**level - 1);
      const itemsInLevel = 2**level;
      const x = Math.round((indexInLevel + 0.5) * (width / itemsInLevel));
      const y = Math.round((level + 0.5) * (height / (levels + 0.5)));
      nodes.push({i, x, y, v: arr[i]});
    }
    let svg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">`;
    nodes.forEach(nod=>{
      const left = 2*nod.i + 1, right = 2*nod.i + 2;
      [left, right].forEach(c=>{
        if(c < nodes.length){
          svg += `<line x1="${nod.x}" y1="${nod.y+14}" x2="${nodes[c].x}" y2="${nodes[c].y-14}" stroke="#40505a" stroke-width="1"/>`;
        }
      });
    });
    nodes.forEach(nod=>{
      const isH = highlightIndices.includes(nod.i);
      svg += `<g><circle cx="${nod.x}" cy="${nod.y}" r="16" fill="${isH? '#ff6b6b' : '#0b2d33'}" stroke="#8899a6" stroke-width="1"/>`;
      svg += `<text x="${nod.x}" y="${nod.y+5}" font-size="11" fill="${isH? '#fff':'#cfefff'}" text-anchor="middle">${nod.v}</text></g>`;
    });
    svg += `</svg>`;
    return svg;
  }

  function getPresets(algoId){
    return presets[algoId] ? presets[algoId].slice() : [];
  }

  // parse user custom array text (comma-separated or JSON)
  function parseArrayText(txt){
    txt = txt.trim();
    if(!txt) return null;
    // try JSON parse
    try{
      const maybe = JSON.parse(txt);
      if(Array.isArray(maybe) && maybe.every(v=>typeof v === 'number')) return maybe;
    }catch(e){}
    // fallback: split by commas and parse numbers
    const parts = txt.split(',').map(s=>s.trim()).filter(Boolean);
    const nums = parts.map(p=>Number(p));
    if(nums.every(n=>!Number.isNaN(n))) return nums;
    return null;
  }

  return {
    getPseudocode,
    describeAction,
    getPseudocodeLineForStep,
    preparePseudocodeMap,
    heapTreeSVGFromArray,
    getPresets,
    parseArrayText
  };
})();