import { LoadingIndicator } from "@/components/application/loading-indicator/loading-indicator";

export default function Loading() {
  return(
    <div className="min-h-screen flex justify-center">
        <LoadingIndicator type="dot-circle" label="Memuat..."/>
    </div>
    )
}