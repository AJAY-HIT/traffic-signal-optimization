# Junction · Traffic Signal Optimization

An interactive, reproducible JavaScript experiment comparing two signal controllers on a four-approach intersection. Open **index.html** directly in a desktop browser. No server or packages are required.

Change the hourly demand for each direction and the random seed, select **Run comparison**, then play the two intersections together or scrub to a specific second. The chart shows queue length through the 15-minute simulation.

## How to interpret the experiment

- Both controllers receive the same 900 one-second Bernoulli arrival samples. Each approach releases one vehicle per two green seconds. Opposing approaches share one phase.
- The fixed policy alternates 25-second green phases. The adaptive policy checks queues after a minimum 10 seconds. It yields when the waiting pair exceeds the active queue by more than one vehicle, or after 40 seconds. Both insert three seconds of clearance.
- Mean accrued delay is total queued vehicle-seconds divided by all arrivals. It includes unfinished waits up to the end of the run. Check final queue length alongside delay.
- With the default example (1,100 / 950 / 300 / 280 vehicles per hour, seed 42), 640 vehicles arrive. Fixed timing serves 494 with 89.9 seconds of accrued delay per arrival. The adaptive policy serves 633 with 12.1 seconds. These are simulation results for one scenario. Try balanced flows and other seeds.

This simplified model omits turns, pedestrians, emergency vehicles, coordination and real sensor feeds. It is an educational comparison and cannot control physical traffic signals.

Run `node --test` with Node.js 22+ for determinism, flow conservation, clearance timing, empty roads and the reference scenario. Core functions live in simulator.js. The UI uses plain SVG and JavaScript.

## Community and license

[How to contribute](CONTRIBUTING.md) · [Report a security concern](SECURITY.md) · [MIT license](LICENSE)
