import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Send, RotateCcw, Loader2 } from "lucide-react";
import { useI18n } from "../i18n-context.js";
import { useToast } from "../lib/toast.jsx";
import { apiRequest } from "../lib/api.js";
import { useApi } from "../lib/useApi.js";
import { PageHeader, Card, Field, LoadingState, ErrorState } from "../components/ui.jsx";

// Only these fields are accepted by POST /api/tenant/applications; anything
// else would be rejected by the backend as a forbidden field.
const EMPTY = {
  fullName: "",
  fatherName: "",
  motherName: "",
  nid: "",
  dob: "",
  gender: "",
  marital: "",
  occupation: "",
  income: "",
  permanentAddress: "",
  presentAddress: "",
  phone: "",
  altPhone: "",
  email: "",
  emergency: "",
  propertyId: "",
  unitId: "",
  moveIn: "",
  lease: "12",
  occupants: "1",
  vehicles: "",
  notes: "",
  confirm: false,
};

const REQUIRED = ["fullName", "nid", "phone", "email", "propertyId", "unitId", "moveIn", "confirm"];

export default function ApplyForRent() {
  const { t } = useI18n();
  const toast = useToast();
  const navigate = useNavigate();
  const {
    data: propertiesData,
    loading: propertiesLoading,
    error: propertiesError,
    reload: reloadProperties,
  } = useApi("/api/tenant/available-properties");
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [units, setUnits] = useState([]);
  const [unitsLoading, setUnitsLoading] = useState(false);
  const [unitsError, setUnitsError] = useState(null);

  useEffect(() => {
    if (!form.propertyId) return;
    let cancelled = false;
    (async () => {
      setUnitsLoading(true);
      setUnitsError(null);
      try {
        const data = await apiRequest(`/api/tenant/properties/${encodeURIComponent(form.propertyId)}/units`);
        if (!cancelled) {
          setUnits(data?.units ?? data ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setUnitsError(err);
          setUnits([]);
        }
      } finally {
        if (!cancelled) setUnitsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [form.propertyId]);

  const properties = propertiesData?.properties ?? [];

  function update(field, value) {
    setForm((f) => {
      const next = { ...f, [field]: value };
      if (field === "propertyId") next.unitId = "";
      return next;
    });
    setErrors((e) => ({ ...e, [field]: undefined }));
    if (field === "propertyId" && !value) {
      setUnits([]);
      setUnitsError(null);
    }
  }

  function validate() {
    const next = {};
    REQUIRED.forEach((key) => {
      const val = form[key];
      if (key === "confirm") {
        if (!val) next.confirm = "This field is required";
      } else if (!String(val).trim()) {
        next[key] = "This field is required";
      }
    });
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) {
      next.email = "This field is required";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(e) {
    e.preventDefault();
    setFormError(null);
    if (!validate()) {
      toast(t("Please fill all required fields"), "error");
      return;
    }

    // Map the form onto the backend's allowed field set only.
    const body = {
      applicantName: form.fullName.trim(),
      mobile: form.phone.trim(),
      email: form.email.trim() || null,
      currentAddress: form.presentAddress.trim() || null,
      permanentAddress: form.permanentAddress.trim() || null,
      occupation: form.occupation.trim() || null,
      moveInDate: form.moveIn || null,
      propertyId: form.propertyId || null,
      unitId: form.unitId || null,
    };

    setSubmitting(true);
    try {
      const created = await apiRequest("/api/tenant/applications", {
        method: "POST",
        body,
      });
      const appId = created?.application?.id;
      if (appId) {
        // DRAFT -> SUBMITTED so the application is actually in review.
        try {
          await apiRequest(
            `/api/tenant/applications/${encodeURIComponent(appId)}/submit`,
            { method: "POST" }
          );
        } catch {
          // Saved as draft; My Application offers a Submit action.
          toast(t("Application saved as draft"), "error");
        }
      }
      toast(t("Application submitted successfully"));
      setForm(EMPTY);
      navigate("/my-application");
    } catch (err) {
      const details =
        err?.details && Array.isArray(err.details)
          ? err.details.join("; ")
          : null;
      setFormError(details || err?.message || t("Something went wrong. Please try again."));
    } finally {
      setSubmitting(false);
    }
  }

  function onReset() {
    setForm(EMPTY);
    setErrors({});
    setFormError(null);
    toast(t("Reset form"));
  }

  const err = (k) => (errors[k] ? errors[k] : undefined);
  const inv = (k) => (errors[k] ? "invalid" : "");

  return (
    <div>
      <PageHeader
        title="Apply for Rent"
        subtitle="Fill in your details to apply for a rental property."
      />

      <div className="notice" style={{ marginBottom: 14 }}>
        {t(
          "Father's/mother's name, NID, date of birth, gender, marital status, income, alternative phone, emergency contact, lease duration, occupants, vehicles and notes are not supported by the Gorvara API yet and will not be submitted."
        )}
      </div>

      <form onSubmit={onSubmit} noValidate>
        <Card style={{ marginBottom: 14 }}>
          <h2>{t("Applicant information")}</h2>
          <div className="form-grid">
            <Field label={t("Full name")} required error={err("fullName")} htmlFor="fullName">
              <input
                id="fullName"
                className={inv("fullName")}
                value={form.fullName}
                onChange={(e) => update("fullName", e.target.value)}
              />
            </Field>
            <Field label={t("Father's name")} htmlFor="fatherName">
              <input
                id="fatherName"
                value={form.fatherName}
                onChange={(e) => update("fatherName", e.target.value)}
              />
            </Field>
            <Field label={t("Mother's name")} htmlFor="motherName">
              <input
                id="motherName"
                value={form.motherName}
                onChange={(e) => update("motherName", e.target.value)}
              />
            </Field>
            <Field label={t("National ID / Passport")} required error={err("nid")} htmlFor="nid">
              <input
                id="nid"
                className={inv("nid")}
                value={form.nid}
                onChange={(e) => update("nid", e.target.value)}
              />
            </Field>
            <Field label={t("Date of birth")} htmlFor="dob">
              <input
                id="dob"
                type="date"
                value={form.dob}
                onChange={(e) => update("dob", e.target.value)}
              />
            </Field>
            <Field label={t("Gender")} htmlFor="gender">
              <select
                id="gender"
                value={form.gender}
                onChange={(e) => update("gender", e.target.value)}
              >
                <option value="">—</option>
                <option value="male">{t("Male")}</option>
                <option value="female">{t("Female")}</option>
                <option value="other">{t("Other")}</option>
              </select>
            </Field>
            <Field label={t("Marital status")} htmlFor="marital">
              <select
                id="marital"
                value={form.marital}
                onChange={(e) => update("marital", e.target.value)}
              >
                <option value="">—</option>
                <option value="single">{t("Single")}</option>
                <option value="married">{t("Married")}</option>
              </select>
            </Field>
            <Field label={t("Occupation")} htmlFor="occupation">
              <input
                id="occupation"
                value={form.occupation}
                onChange={(e) => update("occupation", e.target.value)}
              />
            </Field>
            <Field label={t("Monthly income")} htmlFor="income">
              <input
                id="income"
                type="number"
                min="0"
                value={form.income}
                onChange={(e) => update("income", e.target.value)}
              />
            </Field>
            <Field label={t("Permanent address")} full htmlFor="permanentAddress">
              <input
                id="permanentAddress"
                value={form.permanentAddress}
                onChange={(e) => update("permanentAddress", e.target.value)}
              />
            </Field>
            <Field label={t("Present address")} full htmlFor="presentAddress">
              <input
                id="presentAddress"
                value={form.presentAddress}
                onChange={(e) => update("presentAddress", e.target.value)}
              />
            </Field>
          </div>
        </Card>

        <Card style={{ marginBottom: 14 }}>
          <h2>{t("Contact information")}</h2>
          <div className="form-grid">
            <Field label={t("Phone number")} required error={err("phone")} htmlFor="phone">
              <input
                id="phone"
                className={inv("phone")}
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
              />
            </Field>
            <Field label={t("Alternative phone")} htmlFor="altPhone">
              <input
                id="altPhone"
                value={form.altPhone}
                onChange={(e) => update("altPhone", e.target.value)}
              />
            </Field>
            <Field label={t("Email")} required error={err("email")} htmlFor="email">
              <input
                id="email"
                type="email"
                className={inv("email")}
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
              />
            </Field>
            <Field label={t("Emergency contact")} htmlFor="emergency">
              <input
                id="emergency"
                value={form.emergency}
                onChange={(e) => update("emergency", e.target.value)}
              />
            </Field>
          </div>
        </Card>

        <Card style={{ marginBottom: 14 }}>
          <h2>{t("Property and unit")}</h2>
          {propertiesLoading ? <LoadingState label="Loading properties..." /> : null}
          {propertiesError ? (
            <ErrorState error={propertiesError} onRetry={reloadProperties} />
          ) : null}
          {!propertiesLoading && !propertiesError ? (
            <div className="form-grid">
              <Field label={t("Property")} required error={err("propertyId")} htmlFor="property">
                <select
                  id="property"
                  className={inv("propertyId")}
                  value={form.propertyId}
                  onChange={(e) => update("propertyId", e.target.value)}
                >
                  <option value="">{t("Select a property")}</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                      {p.city ? ` — ${p.city}` : ""}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t("Unit")} required error={err("unitId")} htmlFor="unit">
                <select
                  id="unit"
                  className={inv("unitId")}
                  value={form.unitId}
                  onChange={(e) => update("unitId", e.target.value)}
                  disabled={!form.propertyId || unitsLoading}
                >
                  <option value="">{t("Select a unit")}</option>
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name || u.unit_number || u.label || u.id}
                    </option>
                  ))}
                </select>
                {unitsError ? (
                  <span className="err">{t("Could not load units. Please select a property again.")}</span>
                ) : null}
                {unitsLoading && !unitsError ? (
                  <span className="muted small">{t("Loading units...")}</span>
                ) : null}
              </Field>
              <Field label={t("Preferred move-in date")} required error={err("moveIn")} htmlFor="moveIn">
                <input
                  id="moveIn"
                  type="date"
                  className={inv("moveIn")}
                  value={form.moveIn}
                  onChange={(e) => update("moveIn", e.target.value)}
                />
              </Field>
              <Field label={t("Lease duration (months)")} htmlFor="lease">
                <input
                  id="lease"
                  type="number"
                  min="1"
                  value={form.lease}
                  onChange={(e) => update("lease", e.target.value)}
                />
              </Field>
              <Field label={t("Number of occupants")} htmlFor="occupants">
                <input
                  id="occupants"
                  type="number"
                  min="1"
                  value={form.occupants}
                  onChange={(e) => update("occupants", e.target.value)}
                />
              </Field>
              <Field label={t("Vehicles")} htmlFor="vehicles">
                <input
                  id="vehicles"
                  value={form.vehicles}
                  onChange={(e) => update("vehicles", e.target.value)}
                />
              </Field>
              <Field label={t("Additional notes")} full htmlFor="notes">
                <textarea
                  id="notes"
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                />
              </Field>
            </div>
          ) : null}
          {properties.length === 0 && !propertiesLoading && !propertiesError ? (
            <p className="small muted" style={{ marginTop: 8 }}>
              {t("No properties are available for your account yet.")}
            </p>
          ) : null}
        </Card>

        <Card>
          {formError ? (
            <div className="notice" style={{ marginBottom: 12 }} role="alert">
              {formError}
            </div>
          ) : null}
          <label
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              fontSize: 13.5,
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={form.confirm}
              onChange={(e) => update("confirm", e.target.checked)}
              style={{
                marginTop: 3,
                width: 18,
                height: 18,
                accentColor: "#087e71",
                cursor: "pointer",
                flex: "0 0 auto",
              }}
            />
            <span>
              {t("I confirm that the information provided is accurate.")}
              {errors.confirm ? (
                <span className="err" style={{ display: "block" }}>
                  {t(errors.confirm)}
                </span>
              ) : null}
            </span>
          </label>
          <div className="form-actions">
            <button type="submit" className="btn primary" disabled={submitting}>
              {submitting ? (
                <Loader2 size={16} className="spin" />
              ) : (
                <Send size={16} />
              )}{" "}
              {t("Submit application")}
            </button>
            <button type="button" className="btn ghost" onClick={onReset} disabled={submitting}>
              <RotateCcw size={16} /> {t("Reset form")}
            </button>
          </div>
        </Card>
      </form>
    </div>
  );
}
