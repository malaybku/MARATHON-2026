"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateEventSettings } from "@/lib/admin/actions";

interface EventForm {
  id: string;
  eventName: string;
  eventYear: string;
  eventDate: string;
  reportingTime: string;
  startingTime: string;
  startingPoint: string;
  finishingPoint: string;
  registrationOpen: boolean;
  registrationClose: string;
  registrationFee: string;
  minimumAge: string;
}

interface SettingsProps {
  event: EventForm;
  settings: {
    aboutBengali: string;
    raceCategories: string;
    tshirtSizes: string;
    contactPhone: string;
    contactEmail: string;
    contactAddress: string;
    receiptSignatory: string;
    bibMode: string;
  };
}

export function SettingsForm({ event, settings }: SettingsProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(formData: FormData) {
    setBusy(true);
    setError(null);
    setMessage(null);
    formData.set("eventId", event.id);
    const res = await updateEventSettings(formData);
    if (res.error) setError(res.error);
    else {
      setMessage("Settings saved. The public website is updated.");
      router.refresh();
    }
    setBusy(false);
  }

  return (
    <form action={submit} className="rounded-2xl border border-brand-navy/10 bg-white p-6 shadow-sm">
      <h2 className="font-display text-lg font-semibold">Event Details</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <Label>Event Name</Label>
          <Input name="eventName" defaultValue={event.eventName} />
        </div>
        <div>
          <Label>Event Year</Label>
          <Input name="eventYear" type="number" defaultValue={event.eventYear} />
        </div>
        <div>
          <Label>Event Date</Label>
          <Input name="eventDate" type="date" defaultValue={event.eventDate} />
        </div>
        <div>
          <Label>Reporting Time</Label>
          <Input name="reportingTime" defaultValue={event.reportingTime} placeholder="e.g. 5:30 AM" />
        </div>
        <div>
          <Label>Starting Time</Label>
          <Input name="startingTime" defaultValue={event.startingTime} placeholder="e.g. 6:30 AM" />
        </div>
        <div>
          <Label>Starting Point</Label>
          <Input name="startingPoint" defaultValue={event.startingPoint} />
        </div>
        <div>
          <Label>Finishing Point</Label>
          <Input name="finishingPoint" defaultValue={event.finishingPoint} />
        </div>
        <div>
          <Label>Registration Close Date</Label>
          <Input name="registrationClose" type="date" defaultValue={event.registrationClose} />
        </div>
        <div>
          <Label>Registration Fee (₹, empty = no fee)</Label>
          <Input name="registrationFee" type="number" step="0.01" defaultValue={event.registrationFee} />
        </div>
        <div>
          <Label>Minimum Age</Label>
          <Input name="minimumAge" type="number" defaultValue={event.minimumAge} />
        </div>
        <div>
          <Label>BIB Assignment</Label>
          <Select name="bibMode" defaultValue={settings.bibMode}>
            <option value="automatic">Automatic (on registration)</option>
            <option value="admin_approval">On admin approval</option>
          </Select>
        </div>
        <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium">
          <input type="checkbox" name="registrationOpen" defaultChecked={event.registrationOpen} className="h-4 w-4" />
          Registration Open
        </label>
        <div className="sm:col-span-2 lg:col-span-3">
          <Label>About Section (Bengali)</Label>
          <Textarea name="aboutBengali" defaultValue={settings.aboutBengali} className="font-bengali min-h-24" />
        </div>
        <div>
          <Label>Race Categories (comma separated)</Label>
          <Input name="raceCategories" defaultValue={settings.raceCategories} placeholder="e.g. 5 KM Fun Run, 10 KM, 21.1 KM" />
        </div>
        <div>
          <Label>T-shirt Sizes (comma separated)</Label>
          <Input name="tshirtSizes" defaultValue={settings.tshirtSizes} />
        </div>
        <div>
          <Label>Contact Phone</Label>
          <Input name="contactPhone" defaultValue={settings.contactPhone} />
        </div>
        <div>
          <Label>Contact Email</Label>
          <Input name="contactEmail" defaultValue={settings.contactEmail} />
        </div>
        <div>
          <Label>Contact Address</Label>
          <Input name="contactAddress" defaultValue={settings.contactAddress} />
        </div>
        <div className="sm:col-span-2">
          <Label>Receipt Organizer Signatory</Label>
          <Input name="receiptSignatory" defaultValue={settings.receiptSignatory} />
        </div>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">{message}</p>}

      <Button type="submit" className="mt-6" disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Settings"}
      </Button>
    </form>
  );
}
