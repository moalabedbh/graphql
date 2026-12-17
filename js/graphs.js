
const SVG_NS = "http://www.w3.org/2000/svg";

function createShape(name, attributes){
    const shape= document.createElementNS(SVG_NS, name);
    for (const [key, value] of Object.entries(attributes)) {
        shape.setAttribute(key, value);
    }
    return shape;
}

export function drawXpOverTime(container, rows){

    if (rows.length === 0) {
    container.textContent = "No XP yet.";
    return;
    }

    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox","0 0 600 300");

    const start = new Date(rows[0].createdAt).getTime();
    const end = new Date(rows.at(-1).createdAt).getTime();
    const max = rows.reduce((sum, row) => sum + row.amount, 0);

    let total = 0;
    const points = rows.map((row) => {
        total += row.amount;                              // running total
        const time = new Date(row.createdAt).getTime();
        const x = 50 + ((time - start) / (end - start)) * 500;
        const y = 250 - (total / max) * 200;
        return `${x},${y}`;
    });

    const line = createShape("polyline", {
        points: points.join(" "),
        fill: "none",
        stroke: "teal",
        "stroke-width": 3,
    });

    const xAxis = createShape("line",{ x1: 50, y1: 250, x2: 550, y2: 250, stroke: "grey"});
    const yAxis = createShape("line",{ x1: 50, y1: 50, x2: 50, y2: 250, stroke: "grey"});
    const zeroLabel = createShape("text", { x: 45, y: 250, "text-anchor": "end", "font-size": 14});
    zeroLabel.textContent = "0";
    const startLabel = createShape("text", { x: 50, y: 275, "text-anchor": "start", "font-size": 14});
    startLabel.textContent = new Date(start).toLocaleDateString();
    const maxLabel = createShape("text", { x: 50, y: 40, "text-anchor": "start", "font-size": 14});
    maxLabel.textContent = `${Math.round(max/1000)} kB` 
    const endLabel = createShape("text", { x: 550, y: 275, "text-anchor": "end", "font-size": 14}); 
    endLabel.textContent = new Date(end).toLocaleDateString();


    svg.append(xAxis, yAxis, line, zeroLabel, startLabel, maxLabel, endLabel);
    container.replaceChildren(svg);
}

export function drawXpByProject(container, rows) {
    if (rows.length === 0) {
        container.textContent = "No XP yet.";
        return;
    }
    
    const svg = createShape("svg", { viewBox: "0 0 600 300"});

    const top = [...rows].sort((a,b) => b.amount - a.amount).slice(0, 10);
    const max = top[0].amount;

    top.forEach((row, index) => {
        const y = index * 30;
        const width = (row.amount / max) * 330;
        
        const name = createShape("text", { x: 190, y: y + 15, "text-anchor": "end", "font-size": 12 });
        name.textContent = row.path.split("/").at(-1);

        const bar = createShape("rect", { x: 200, y: y, width: width, height: 20, fill: "teal"});
        const value = createShape("text", { x: 205 + width, y: y + 15, "font-size": 12 });
        value.textContent = `${Math.round(row.amount / 1000)} kB`;

        svg.append(name, bar, value);
    });
    container.replaceChildren(svg);
}