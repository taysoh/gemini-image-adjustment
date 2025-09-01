import { Header } from "@/components/header"
import { ProfileSkeleton } from "@/components/loading-skeleton"

export default function Loading() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <ProfileSkeleton />
      </main>
    </div>
  )
}
