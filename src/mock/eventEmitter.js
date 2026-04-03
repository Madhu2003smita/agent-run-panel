import successFixture from "./fixtures/run_success.json";
import errorFixture from "./fixtures/run_error.json";

export function startMockRun(callback, fixture = "success") {
  const fixtureData = fixture === "success" ? successFixture : errorFixture;

  if (!fixtureData || fixtureData.length === 0) {
    console.error("Invalid fixture data");
    return;
  }

  // Calculate delays based on event timestamps
  const startTime = fixtureData[0].timestamp;

  fixtureData.forEach((event) => {
    const delay = event.timestamp - startTime;
    setTimeout(() => {
      callback(event);
    }, delay);
  });
}