const width = window.innerWidth;
const height = window.innerHeight;

const svg = d3.select("#graph");

const data = await d3.json("./love-actually.json");

const nodePositions = {};
data.nodes.forEach((d, i) => {
    nodePositions[d.id] = i;
});

const xScale = d3.scaleLinear()
    .domain([0, data.nodes.length - 1])
    .range([50, width - 50]);

const links = svg.append("g")
    .selectAll("path")
    .data(data.links)
    .enter()
    .append("path")
    .attr("fill", "none")
    .attr("stroke", "black")
    .attr("opacity", 0.3)
    .attr("d", d => {
        const x1 = xScale(nodePositions[d.source]);
        const x2 = xScale(nodePositions[d.target]);
        const radius = Math.abs(x2 - x1) / 2;

        return `M ${x1},${height / 2} A ${radius},${radius} 0 0,1 ${x2},${height / 2}`;
    });

const nodes = svg.append("g")
    .selectAll("circle")
    .data(data.nodes)
    .enter()
    .append("circle")
    .attr("cx", d => xScale(nodePositions[d.id]))
    .attr("cy", height / 2)
    .attr("r", 6)
    .attr("fill", "steelblue");

nodes.on("mouseover", function (event, d) {
    d3.select("#tooltip")
        .style("display", "block")
        .html(`<strong>${d.name}</strong>`)
        .style("left", `${event.pageX + 10}px`)
        .style("top", `${event.pageY + 10}px`);
});

links.on("mouseover", function (event, d) {
    d3.select("#tooltip")
        .style("display", "block")
        .html(`${d.source} → ${d.target}`)
        .style("left", `${event.pageX + 10}px`)
        .style("top", `${event.pageY + 10}px`);
});