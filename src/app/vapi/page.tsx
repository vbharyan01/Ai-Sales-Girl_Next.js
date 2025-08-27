"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/components/auth-provider'
import { Phone, Mic, Play, Square, Settings, Save, Key } from 'lucide-react'
import { toast } from '@/hooks/use-toast'

// Force dynamic rendering to prevent static generation issues
export const dynamic = 'force-dynamic'

interface VapiCredentials {
  vapiApiKey: string
  vapiAssistantId: string
  twilioAccountSid: string
  twilioAuthToken: string
  twilioPhoneNumber: string
}

export default function VapiControlPage() {
  const { isAuthed, isLoading } = useAuth()
  const [isCallActive, setIsCallActive] = useState(false)
  const [phoneNumber, setPhoneNumber] = useState('')
  const [script, setScript] = useState('')
  const [selectedVoice, setSelectedVoice] = useState('sarah')
  const [credentials, setCredentials] = useState<VapiCredentials>({
    vapiApiKey: '',
    vapiAssistantId: '',
    twilioAccountSid: '',
    twilioAuthToken: '',
    twilioPhoneNumber: ''
  })
  const [isLoadingCredentials, setIsLoadingCredentials] = useState(false)
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !isAuthed) {
      router.push('/login')
    }
  }, [isLoading, isAuthed, router])

  // Load saved credentials on component mount
  useEffect(() => {
    if (isAuthed) {
      loadCredentials()
    }
  }, [isAuthed])

  const loadCredentials = () => {
    try {
      const saved = localStorage.getItem('vapi_credentials')
      if (saved) {
        setCredentials(JSON.parse(saved))
      }
    } catch (error) {
      console.error('Error loading credentials:', error)
    }
  }

  const saveCredentials = async () => {
    setIsLoadingCredentials(true)
    try {
      // Save to localStorage
      localStorage.setItem('vapi_credentials', JSON.stringify(credentials))
      
      toast({
        title: "Credentials saved!",
        description: "Your VAPI and Twilio credentials have been saved successfully.",
      })
    } catch (error) {
      toast({
        title: "Error saving credentials",
        description: "Failed to save credentials. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoadingCredentials(false)
    }
  }

  const handleStartCall = async () => {
    if (!phoneNumber) {
      toast({
        title: "Phone number required",
        description: "Please enter a phone number to start the call.",
        variant: "destructive",
      })
      return
    }

    // Auto-format phone number to ensure it has country code
    let formattedPhoneNumber = phoneNumber.trim()
    
    // If it's a 10-digit number, assume it's Indian and add +91
    if (formattedPhoneNumber.replace(/\D/g, '').length === 10 && !formattedPhoneNumber.startsWith('+')) {
      formattedPhoneNumber = `+91${formattedPhoneNumber.replace(/\D/g, '')}`
      setPhoneNumber(formattedPhoneNumber)
      toast({
        title: "Phone number formatted",
        description: `Added country code: ${formattedPhoneNumber}`,
      })
    }
    
    // If it's a 10-digit number without country code, show error
    if (formattedPhoneNumber.replace(/\D/g, '').length === 10 && !formattedPhoneNumber.startsWith('+')) {
      toast({
        title: "Country code required",
        description: "Please enter the full phone number with country code (e.g., +919056046578)",
        variant: "destructive",
      })
      return
    }

    if (!credentials.vapiApiKey || !credentials.vapiAssistantId) {
      toast({
        title: "VAPI credentials required",
        description: "Please save your VAPI API Key and Assistant ID before making calls.",
        variant: "destructive",
      })
      return
    }





    setIsCallActive(true)
    
    try {
      // Create VAPI call using our API
      const response = await fetch('/api/vapi', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phoneNumber: formattedPhoneNumber,
          script,
          voice: selectedVoice,
          credentials
        })
      })

      if (response.ok) {
        const data = await response.json()
        toast({
          title: "Call initiated!",
          description: `Starting call to ${formattedPhoneNumber}`,
        })
        console.log('VAPI call created:', data)
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to create call')
      }
    } catch (error) {
      toast({
        title: "Call failed",
        description: error instanceof Error ? error.message : "Failed to initiate call. Please check your credentials.",
        variant: "destructive",
      })
      setIsCallActive(false)
    }
  }

  const handleEndCall = () => {
    setIsCallActive(false)
    toast({
      title: "Call ended",
      description: "The call has been terminated.",
    })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  if (!isAuthed) {
    return null
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Sales Control</h1>
        <p className="text-gray-600 text-lg">Make AI-powered sales calls with VAPI AI agent + Twilio calling</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* VAPI Credentials Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <Key className="mr-2 h-5 w-5" />
              VAPI Credentials
            </CardTitle>
            <CardDescription>VAPI provides the AI agent, Twilio makes the phone call</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="vapiApiKey" className="text-sm font-medium">VAPI API Key</Label>
              <Input
                id="vapiApiKey"
                type="password"
                value={credentials.vapiApiKey}
                onChange={(e) => setCredentials(prev => ({ ...prev, vapiApiKey: e.target.value }))}
                placeholder="Enter your VAPI API key"
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="vapiAssistantId" className="text-sm font-medium">Assistant ID</Label>
              <Input
                id="vapiAssistantId"
                value={credentials.vapiAssistantId}
                onChange={(e) => setCredentials(prev => ({ ...prev, vapiAssistantId: e.target.value }))}
                placeholder="Enter your VAPI Assistant ID"
                className="mt-1"
              />
            </div>


          </CardContent>
        </Card>

        {/* Twilio Credentials Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <Phone className="mr-2 h-5 w-5" />
              Twilio Credentials
            </CardTitle>
            <CardDescription>Required for making the actual phone call</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="twilioAccountSid" className="text-sm font-medium">Account SID</Label>
              <Input
                id="twilioAccountSid"
                value={credentials.twilioAccountSid}
                onChange={(e) => setCredentials(prev => ({ ...prev, twilioAccountSid: e.target.value }))}
                placeholder="Enter your Twilio Account SID"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="twilioAuthToken" className="text-sm font-medium">Auth Token</Label>
              <Input
                id="twilioAuthToken"
                type="password"
                value={credentials.twilioAuthToken}
                onChange={(e) => setCredentials(prev => ({ ...prev, twilioAuthToken: e.target.value }))}
                placeholder="Enter your Twilio Auth Token"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="twilioPhoneNumber" className="text-sm font-medium">Twilio Phone Number</Label>
              <Input
                id="twilioPhoneNumber"
                value={credentials.twilioPhoneNumber}
                onChange={(e) => setCredentials(prev => ({ ...prev, twilioPhoneNumber: e.target.value }))}
                placeholder="+1 (555) 123-4567"
                className="mt-1"
              />
            </div>
          </CardContent>
        </Card>

        {/* Call Control Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <Phone className="mr-2 h-5 w-5" />
              Make Call
            </CardTitle>
            <CardDescription>Start an AI sales call</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="phone" className="text-sm font-medium">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+91 98765 43210"
                disabled={isCallActive}
                className="mt-1"
              />
              <p className="text-xs text-gray-500 mt-1">Use +91 for Indian numbers</p>
            </div>
            
            <div>
              <Label htmlFor="voice" className="text-sm font-medium">AI Voice</Label>
              <Select value={selectedVoice} onValueChange={setSelectedVoice} disabled={isCallActive}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select voice" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sarah">Sarah (Professional)</SelectItem>
                  <SelectItem value="mike">Mike (Friendly)</SelectItem>
                  <SelectItem value="emma">Emma (Enthusiastic)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="pt-2">
              {!isCallActive ? (
                <Button onClick={handleStartCall} className="w-full" disabled={!phoneNumber}>
                  <Play className="mr-2 h-4 w-4" />
                  Start Call
                </Button>
              ) : (
                <Button onClick={handleEndCall} variant="destructive" className="w-full">
                  <Square className="mr-2 h-4 w-4" />
                  End Call
                </Button>
              )}
            </div>

            {isCallActive && (
              <div className="flex items-center justify-center p-4 bg-green-50 rounded-lg border border-green-200">
                <Mic className="mr-2 h-4 w-4 text-green-600" />
                <span className="text-green-600 font-medium">Call in progress...</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Save Credentials Button */}
      <div className="mt-6 text-center">
        <Button 
          onClick={saveCredentials} 
          className="px-8" 
          disabled={isLoadingCredentials}
        >
          <Save className="mr-2 h-4 w-4" />
          {isLoadingCredentials ? 'Saving...' : 'Save All Credentials'}
        </Button>
      </div>

      {/* Script Panel */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center text-lg">
            <Settings className="mr-2 h-5 w-5" />
            Sales Script
          </CardTitle>
          <CardDescription>Customize your AI conversation (optional)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="script" className="text-sm font-medium">Conversation Script</Label>
              <Textarea
                id="script"
                value={script}
                onChange={(e) => setScript(e.target.value)}
                placeholder="Enter your sales script here... (leave empty to use default AI behavior)"
                rows={4}
                disabled={isCallActive}
                className="mt-1"
              />
            </div>
            
            <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
              <p className="font-medium mb-2">💡 Tips:</p>
              <ul className="space-y-1">
                <li>• Keep it conversational and natural</li>
                <li>• Include key selling points</li>
                <li>• Add objection handling responses</li>
                <li>• Set clear call-to-action</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
