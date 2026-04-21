import * as utils from "./utils.js";

const width = window.innerWidth;
const height = window.innerHeight;

const domSvg = document.querySelector("#graph");
domSvg.setAttribute("width", width);
domSvg.setAttribute("height", height);

const data = await d3.json("./love-actually.json");

const svg = d3.select("#graph");

const graph = svg.append("g")
    .attr("transform", `translate(50, 50)`);

const links = svg.append("g")
    .selectAll("line")
    .data(data.links)
    .enter()
    .append("line")
    .attr("stroke", "black")
    .attr("stroke-width", 1);

console.log("links", data.links);

const nodes = svg.append("g")
    .selectAll("circle")
    .data(data.nodes)
    .enter()
    .append("circle")
    .attr("fill", "steelblue")
    .attr("r", 10)
    .attr("cx", () => width * Math.random())
    .attr("cy", () => height * Math.random());

nodes
    .on("mouseover", function (event, d) {
        d3.select(event.currentTarget)
            .transition()
            .duration(200)
            .attr("r", 15);

        d3.select("#tooltip")
            .style("display", "block")
            .html(`<strong>${d.name}</strong>`)
            .style("left", `${event.pageX + 10}px`)
            .style("top", `${event.pageY + 10}px`);

        d3.selectAll(links.filter(l => l.source.id === d.id || l.target.id === d.id))
            .transition()
            .duration(200)
            .attr("stroke-width", 3);

        utils.fadeInToolTip();
    })
    .on("mouseout", function (event, d) {
        d3.select(event.currentTarget)
            .transition()
            .duration(200)
            .attr("r", 10);

        d3.selectAll(links.filter(l => l.source.id === d.id || l.target.id === d.id))
            .transition()
            .duration(200)
            .attr("stroke-width", 1);

        utils.fadeOutToolTip();
    });

nodes.call(d3.drag()
    .on("start", dragstarted)
    .on("drag", dragged)
    .on("end", dragended));

function dragstarted(event, d) {
    if (!event.active) simulation.alphaTarget(0.3).restart();
    d.fx = d.x;
    d.fy = d.y;
}
function dragged(event, d) {
    d.fx = event.x;
    d.fy = event.y;
}
function dragended(event, d) {
    if (!event.active) simulation.alphaTarget(0);
    d.fx = null;
    d.fy = null;
}

console.log("nodes", data.nodes);

links.on("mouseover", function (event, d) {
    d3.select(event.currentTarget)
        .transition()
        .duration(200)
        .attr("stroke-width", 3);

    d3.select("#tooltip")
        .style("display", "block")
        .html(`<p>${d.source.name} & ${d.target.name}</p>`)
        .style("left", `${event.pageX + 10}px`)
        .style("top", `${event.pageY + 10}px`);

    utils.fadeInToolTip();
})
.on("mouseout", function () {
    d3.select(this)
        .transition()
        .duration(200)
        .attr("stroke-width", 1);

    utils.fadeOutToolTip();
});

const simulation = d3.forceSimulation()
    .nodes(data.nodes)
    .force("center", d3.forceCenter(width / 2, height / 2).strength(0.5))
    .force("collide", d3.forceCollide(30))
    .force("charge", d3.forceManyBody().strength(-10))
    .force("link", d3.forceLink()
        .links(data.links)
        .id(d => d.id)
    )
    .on("tick", () => {

        nodes
            .attr("cx", d => d.x)
            .attr("cy", d => d.y);

        links
            .attr("x1", d => d.source.x)
            .attr("y1", d => d.source.y)
            .attr("x2", d => d.target.x)
            .attr("y2", d => d.target.y);
    });