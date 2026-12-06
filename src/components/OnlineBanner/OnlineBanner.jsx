import "./OnlineBanner.css";

export default function OnlineBanner({ isOnline }) {
  if (isOnline) {
    return null;
  }

  return <div className="offline-banner">You are offline</div>;
}
