import { Redirect } from 'expo-router';

/** The prototype viewer exists only in the browser; on device it is the app. */
export default function PrototypeRoute() {
  return <Redirect href="/" />;
}
