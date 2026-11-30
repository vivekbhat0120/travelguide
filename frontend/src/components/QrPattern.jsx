const FINDER_CORNERS = [
  [0, 0],
  [0, 6],
  [6, 0],
];

function isFilled(row, col) {
  for (const [startRow, startCol] of FINDER_CORNERS) {
    const localRow = row - startRow;
    const localCol = col - startCol;
    if (localRow >= 0 && localRow < 3 && localCol >= 0 && localCol < 3) {
      return (
        localRow === 0 ||
        localRow === 2 ||
        localCol === 0 ||
        localCol === 2 ||
        (localRow === 1 && localCol === 1)
      );
    }
  }

  return (row * 7 + col * 11 + row * col) % 3 === 0;
}

export default function QrPattern() {
  return (
    <div className="qr-art" aria-hidden="true">
      {Array.from({ length: 81 }, (_, index) => (
        <span
          key={index}
          className={`qr-art__cell${isFilled(Math.floor(index / 9), index % 9) ? " qr-art__cell--filled" : ""}`}
        />
      ))}
    </div>
  );
}
