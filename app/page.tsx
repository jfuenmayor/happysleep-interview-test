import ContactForm from "@/components/notify/contact-form";

export default function Page() {
  return (
    <div className="flex flex-col items-center justify-center gap-10">
      <p>
        We noticed you want to receive a notification once our Toffee Coffee is
        available in your area!
        <br />
        <br />
        Please fill in the form below and we will notify you once it is
        available.
      </p>
      <ContactForm />
    </div>
  );
}
