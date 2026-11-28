const express = require('express');
const app = express();

app.use(express.static('public')); // Serve frontend files

app.get('/api/time-complexity', (req, res) => {
  res.json({
    bubbleSort: 'O(n^2)',
    quickSort: 'O(n log n)',
    mergeSort: 'O(n log n)',
    heapSort: 'O(n log n)',
    radixSort: 'O(nk)',
    countingSort: 'O(n + k)',
  });
});

app.listen(3000, () => {
  console.log('Server is running at http://localhost:3000');
});
