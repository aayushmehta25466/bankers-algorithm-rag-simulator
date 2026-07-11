export function calculateNeed(maxMatrix, allocationMatrix) {
  const n = maxMatrix.length;
  const m = maxMatrix[0].length;
  const need = Array.from({ length: n }, () => Array(m).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++)
      need[i][j] = maxMatrix[i][j] - allocationMatrix[i][j];
  return need;
}

export function isSafeState(available, maxMatrix, allocationMatrix, onStep) {
  const n = maxMatrix.length;
  const m = maxMatrix[0].length;
  const need = calculateNeed(maxMatrix, allocationMatrix);
  const work = [...available];
  const finish = Array(n).fill(false);
  const safeSequence = [];

  for (let pass = 0; pass < n; pass++) {
    let found = false;
    for (let i = 0; i < n; i++) {
      if (!finish[i] && need[i].every((v, j) => v <= work[j])) {
        if (onStep) onStep({ type: 'check', process: i, need: need[i], work: [...work], canExec: true, pass });
        for (let j = 0; j < m; j++) work[j] += allocationMatrix[i][j];
        finish[i] = true;
        safeSequence.push(i);
        found = true;
        if (onStep) onStep({ type: 'finish', process: i, work: [...work], safeSequence: [...safeSequence], pass });
        break;
      } else if (!finish[i]) {
        if (onStep) onStep({ type: 'check', process: i, need: need[i], work: [...work], canExec: false, pass });
      }
    }
    if (!found) {
      if (onStep) onStep({ type: 'deadlock', work: [...work], finish: [...finish], pass });
      return { safe: false, sequence: [], steps: [] };
    }
  }
  return { safe: true, sequence: safeSequence };
}

export function resourceRequest(processId, request, available, maxMatrix, allocationMatrix) {
  const m = maxMatrix[0].length;
  const need = calculateNeed(maxMatrix, allocationMatrix);

  if (request.some((v, j) => v > need[processId][j]))
    return { success: false, message: '❌ Request exceeds Need. Process cannot claim more than its maximum.', newAvailable: null, newAllocation: null };

  if (request.some((v, j) => v > available[j]))
    return { success: false, message: '❌ Resources not available currently. Not enough free resources.', newAvailable: null, newAllocation: null };

  const availableTemp = available.map((v, j) => v - request[j]);
  const allocationTemp = allocationMatrix.map(row => [...row]);
  request.forEach((v, j) => allocationTemp[processId][j] += v);

  const result = isSafeState(availableTemp, maxMatrix, allocationTemp);
  if (result.safe) {
    return {
      success: true,
      message: '✅ Request can be granted safely!',
      newAvailable: availableTemp,
      newAllocation: allocationTemp,
    };
  } else {
    return { success: false, message: '❌ Request would lead to an unsafe state. Denied to avoid deadlock.', newAvailable: null, newAllocation: null };
  }
}
