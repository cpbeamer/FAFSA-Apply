import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowRight, FileText, DollarSign, PenTool, BarChart3 } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            College Financial Aid & Scholarship Filing Agent
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Automate your FAFSA, CSS Profile, and scholarship applications. 
            Get matched with eligible scholarships and track your financial aid journey.
          </p>
          <div className="mt-8 space-x-4">
            <Link href="/auth/register">
              <Button size="lg">
                Get Started <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button size="lg" variant="outline">
                Sign In
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-16">
          <Card>
            <CardHeader>
              <FileText className="h-10 w-10 text-blue-600 mb-2" />
              <CardTitle>Smart Form Filing</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Automatically fill FAFSA and CSS Profile forms with your financial data
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <DollarSign className="h-10 w-10 text-green-600 mb-2" />
              <CardTitle>Scholarship Matching</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Get matched with scholarships based on your profile and eligibility
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <PenTool className="h-10 w-10 text-purple-600 mb-2" />
              <CardTitle>Essay Generation</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                AI-powered essay drafts tailored to each scholarship requirement
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <BarChart3 className="h-10 w-10 text-orange-600 mb-2" />
              <CardTitle>Application Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Monitor application status and manage deadlines in one dashboard
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        <div className="mt-16 bg-white rounded-lg shadow-xl p-8">
          <h2 className="text-3xl font-bold text-center mb-8">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600">1</span>
              </div>
              <h3 className="font-semibold mb-2">Upload Documents</h3>
              <p className="text-gray-600">
                Upload tax forms, transcripts, and financial documents
              </p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600">2</span>
              </div>
              <h3 className="font-semibold mb-2">Get Matched</h3>
              <p className="text-gray-600">
                Our AI matches you with eligible scholarships and aid
              </p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600">3</span>
              </div>
              <h3 className="font-semibold mb-2">Submit & Track</h3>
              <p className="text-gray-600">
                Submit applications and track their status in real-time
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}