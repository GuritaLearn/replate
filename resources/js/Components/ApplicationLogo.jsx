export default function ApplicationLogo({ className }) {
    return (
        <img
            src="/image/logofix.png"
            alt="Replate"
            width={500}
            height={285}
            className={className || 'h-12 w-auto object-contain'}
        />
    );
}