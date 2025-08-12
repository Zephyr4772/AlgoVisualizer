// algorithms.js
// Shared sorting algorithms and action recorder.
// Now supports pseudocodeLine tagging for each record.
// API: algorithms.getActionsFor(algoId, arr, options)
// options: { tagPseudocode:true }  -> algorithms will attach pseudocodeLine where implemented.

const algorithms = (function(){
  let actions = [];
  let lastComparisons = 0;
  let lastSwaps = 0;

  function record(arr, indices=[], type='', pseudoLine = null){
    const act = { snapshot: arr.slice(), indices: indices.slice(), type };
    if(Number.isFinite(pseudoLine)) act.pseudocodeLine = pseudoLine;
    actions.push(act);
  }

  function reset(){
    actions = [];
    lastComparisons = 0;
    lastSwaps = 0;
  }

  // -- For each algorithm we'll use consistent pseudocode line indexes (0-based)
  // bubble: 0: for i..., 1: for j..., 2: if a[j] > a[j+1] then swap
  // selection: 0..4 (see learner)
  // insertion: 0..6
  // merge: 0..3
  // quick: 0..2
  // heap: 0..2
  // shell: 0..3

  function genBubble(arr){
    const a = arr.slice(); const n = a.length;
    for(let i=0;i<n;i++){
      for(let j=0;j<n-i-1;j++){
        lastComparisons++; record(a, [j,j+1], 'compare', 1);
        if(a[j] > a[j+1]){
          lastSwaps++; [a[j], a[j+1]] = [a[j+1], a[j]];
          record(a, [j,j+1], 'swap', 2);
        }
      }
    }
    return actions;
  }

  function genSelection(arr){
    const a = arr.slice(), n=a.length;
    for(let i=0;i<n;i++){
      let min=i;
      for(let j=i+1;j<n;j++){
        lastComparisons++; record(a, [min,j], 'compare', 2);
        if(a[j] < a[min]) min = j;
      }
      if(min !== i){
        lastSwaps++; [a[i], a[min]] = [a[min], a[i]];
        record(a, [i,min], 'swap', 4);
      }
    }
    return actions;
  }

  function genInsertion(arr){
    const a = arr.slice(), n=a.length;
    for(let i=1;i<n;i++){
      const key = a[i]; let j=i-1;
      record(a, [i], 'select', 1); // entering with key
      while(j>=0){
        lastComparisons++; record(a, [j,j+1], 'compare', 3);
        if(a[j] > key){
          a[j+1] = a[j];
          record(a, [j+1,j], 'overwrite', 4);
          j--;
        } else break;
      }
      a[j+1] = key;
      record(a, [j+1], 'insert', 6);
    }
    return actions;
  }

  function genMerge(arr){
    const a = arr.slice();
    function merge(l,m,r){
      const left = a.slice(l,m+1), right = a.slice(m+1,r+1);
      let i=0, j=0, k=l;
      while(i<left.length && j<right.length){
        lastComparisons++; record(a, [l+i, m+1+j], 'compare', 2);
        if(left[i] <= right[j]) a[k++] = left[i++];
        else a[k++] = right[j++];
        record(a, [k-1], 'overwrite', 3);
      }
      while(i<left.length){ a[k++] = left[i++]; record(a, [k-1], 'overwrite', 3); }
      while(j<right.length){ a[k++] = right[j++]; record(a, [k-1], 'overwrite', 3); }
    }
    function ms(l,r){ if(l>=r) return; const mid=Math.floor((l+r)/2); ms(l,mid); ms(mid+1,r); merge(l,mid,r); }
    ms(0,a.length-1);
    return actions;
  }

  function genQuick(arr){
    const a = arr.slice();
    function partition(l,r){
      const pivot = a[r];
      let i=l;
      record(a, [r], 'pivot', 0);
      for(let j=l;j<r;j++){
        lastComparisons++; record(a, [j,r], 'compare', 1);
        if(a[j] < pivot){
          lastSwaps++; [a[i], a[j]] = [a[j], a[i]];
          record(a, [i,j], 'swap', 1);
          i++;
        }
      }
      lastSwaps++; [a[i], a[r]] = [a[r], a[i]];
      record(a, [i,r], 'swap', 1);
      return i;
    }
    function q(l,r){ if(l<r){ const p = partition(l,r); q(l,p-1); q(p+1,r); } }
    q(0,a.length-1);
    return actions;
  }

  function genHeap(arr){
    const a = arr.slice();
    let n = a.length;
    function heapify(n,i){
      let largest = i, l=2*i+1, r=2*i+2;
      if(l<n){ lastComparisons++; record(a,[l,largest],'compare',0); if(a[l] > a[largest]) largest = l; }
      if(r<n){ lastComparisons++; record(a,[r,largest],'compare',0); if(a[r] > a[largest]) largest = r; }
      if(largest !== i){
        lastSwaps++; [a[i], a[largest]] = [a[largest], a[i]];
        record(a,[i,largest],'swap',0);
        heapify(n, largest);
      }
    }
    // build
    record(a, [], 'buildHeap', 0);
    for(let i=Math.floor(n/2)-1;i>=0;i--) heapify(n,i);
    // extract
    for(let i=n-1;i>0;i--){
      lastSwaps++; [a[0], a[i]] = [a[i], a[0]];
      record(a, [0,i], 'swap', 1); // swap root & last
      heapify(i,0);
    }
    return actions;
  }

  function genShell(arr){
    const a = arr.slice();
    let n = a.length;
    for(let gap=Math.floor(n/2); gap>0; gap=Math.floor(gap/2)){
      record(a, [gap], 'gap', 0);
      for(let i=gap;i<n;i++){
        let temp = a[i], j=i;
        while(j>=gap){
          lastComparisons++; record(a,[j,j-gap],'compare',1);
          if(a[j-gap] > temp){ a[j] = a[j-gap]; record(a,[j,j-gap],'overwrite',2); j-=gap; } else break;
        }
        a[j]=temp; record(a,[j],'insert',2);
      }
    }
    return actions;
  }

  // API
  function getActionsFor(algoId, arr, options = {}){
    reset();
    record(arr, [], 'init', null);
    switch(algoId){
      case 'bubble': genBubble(arr); break;
      case 'selection': genSelection(arr); break;
      case 'insertion': genInsertion(arr); break;
      case 'merge': genMerge(arr); break;
      case 'quick': genQuick(arr); break;
      case 'heap': genHeap(arr); break;
      case 'shell': genShell(arr); break;
      default: genBubble(arr); break;
    }
    // attach stats
    getActionsFor.lastComparisons = lastComparisons;
    getActionsFor.lastSwaps = lastSwaps;
    lastComparisons = getActionsFor.lastComparisons;
    lastSwaps = getActionsFor.lastSwaps;
    return actions;
  }

  return {
    getActionsFor,
    get lastComparisons(){ return getActionsFor.lastComparisons || 0; },
    get lastSwaps(){ return getActionsFor.lastSwaps || 0; }
  };
})();