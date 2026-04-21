export function firstLetterUppercase(string) {
  return string.charAt(0).toUpperCase() + string.slice(1);
}

export function fadeInToolTip() {
  d3.select("#tooltip")
    .transition()
    .duration(200)
    .style("opacity", 1);
}

export function fadeOutToolTip() {
  d3.select("#tooltip")
    .transition()
    .duration(200)
    .style("opacity", 0)
    .on("end", function () {
      d3.select("#tooltip").attr("display", "none");
    });
}
