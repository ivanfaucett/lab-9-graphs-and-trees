import * as utils from "./utils.js";

const width = window.innerWidth;
const height = window.innerHeight;

const domSvg = document.querySelector("#graph");
domSvg.setAttribute("width", width);
domSvg.setAttribute("height", height);

// Load data here

// top-level await ✨ i love esmodules
const { network: data } = await d3.json("./forrest-gump.json");

const svg = d3.select("#graph");

const graph = svg.append("g")
    .attr("transform", `translate(50, 50)`)

const links = svg.append("g")
    .selectAll("line")
    .data(data.edges)
    .enter()
    .append("line")
    .attr("stroke", (d, i) => "black")
    .attr("stroke-width", 1)

console.log("mutated links", data.edges);

const nodes = svg.append("g")
    .selectAll("circle")
    .data(data.nodes)
    .enter()
    .append("circle")
    .attr("fill", (d, i) => d.color)
    .attr("r", 10);

// Nodes should increase radius slightly on hover
nodes
    .on("mouseover", function (event, d) {
        d3.select(event.currentTarget)
            .transition()
            .duration(200)
            .attr("r", 15);

        d3.select("#tooltip")
            .style("display", "block")
            .html(`
                <strong>${d.name}</strong>
            `)
            .style("left", `${event.pageX + 10}px`)
            .style("top", `${event.pageY + 10}px`);

        d3.selectAll(links.filter(l => l.source.id === d.id || l.target.id === d.id))
            .transition()
            .duration(200)
            .attr("stroke-width", 3);

        utils.fadeInToolTip();
    }).on("mouseout", function (event, d) {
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

// Nodes should be draggable by the user.
nodes.call(d3.drag()
    .on("start", dragstarted)
    .on("drag", dragged)
    .on("end", dragended));
// This is helpful because sometimes the lines make the graph
// all jumbled up.

function dragstarted(event, d) {
    // Concept of alpha: Turns down the simulation's "speed" i guess.
    // Makes sure the graph isn't totally spazzing out when you drag a node.
    // https://github.com/d3/d3-force/blob/v3.0.0/README.md#simulation_alpha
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

// Nodes should, on hover, display the tooltip with the character's name.

console.log("mutated nodes", data.nodes);

// Links should, on hover, display the tooltip with the connection information.
links.on("mouseover", function (event, d) {
    d3.select(event.currentTarget)
        .transition()
        .duration(200)
        .attr("stroke-width", 3);

    d3.select("#tooltip")
        .style("display", "block")
        .html(`
                <p>${d.source.name} & ${d.target.name}</p>
            `)
        .style("left", `${event.pageX + 10}px`)
        .style("top", `${event.pageY + 10}px`);

    utils.fadeInToolTip();
}).on("mouseout", function (event, d) {
    d3.select(event.currentTarget)
        .transition()
        .duration(200)
        .attr("stroke-width", 1);

    utils.fadeOutToolTip();
});

/* 
    We’ve drawn the circles, but now we want their positions to be determined using a force layout. A force layout uses a physics-based simulation to make objects attract/repel each other, avoid collisions, and so on. Our simulation will have the nodes repel each other while gravitating towards a central point. We’ll need to create a simulation function:
*/

const simulation = d3.forceSimulation()
    .nodes(data.nodes)
    .force("center", d3.forceCenter(width / 2, height / 2)
        .strength(0.5) // Try to center at the middle of the SVG
    )
    .force("collide", d3.forceCollide(30)) // prevent overlapping
    .force("charge", d3.forceManyBody().strength(-10)) // attract (+) or repel (-)
    .force("link", d3.forceLink()
        .links(data.edges)
        .id((d) => d.id)
        // .strength(1)
        // .distance(50)
    )
    .on("tick", () => {
        // On each tick of the simulation,

        // Update the nodes' positions
        nodes
            .attr("cx", (d) => d.x)
            .attr("cy", (d) => d.y);

        // And update the lines' positions.
        links
            .attr("x1", (d) => d.source.x)
            .attr("y1", (d) => d.source.y)
            .attr("x2", (d) => d.target.x)
            .attr("y2", (d) => d.target.y);
    });