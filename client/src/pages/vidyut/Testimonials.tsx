import { useState } from 'react';
import { Landmark, Leaf, BookOpen } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

const testimonials = [
  {
    name: 'Swetha Sri', logo: Landmark,
    role: 'Principal',
    school: 'Murthy School',
    sample: false,
    quote: 'VIDYUT has helped our school simplify daily administration, streamline fee management and improve parent communication. It has made our school operations',
    emphasis: 'more efficient and organized.',
  },
  {
    name: 'Arjun Reddy', logo: Leaf,
    sample: true,
    role: 'Class teacher',
    school: 'Rainleaf Academy', students: '680',
    quote: 'Once I’ve taken attendance, I can let parents know who’s absent and get straight to',
    emphasis: 'the first lesson.',
  },
  {
    name: 'Meera Nair', logo: BookOpen,
    sample: true,
    role: 'Accounts officer',
    school: 'Blue Orchard High School', students: '920',
    quote: 'When a parent asks what’s still due, I can show them every payment and print a receipt',
    emphasis: 'while we talk.',
  },
];

export function Testimonials() {
  const [selected, setSelected] = useState(0);
  const reduced = useReducedMotion();
  return (
    <section id="testimonials" className="vh-stories" aria-labelledby="vh-stories-title">
      <motion.div className="vh-story-inner" initial={reduced ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .1 }}
        transition={{ duration: .65, ease: 'easeOut' }}>
        <h2 id="vh-stories-title">Testimonials</h2>
        <div className="vs-schools" role="group" aria-label="Select a school">
          {testimonials.map(({ school, logo: Icon }, i) => (
            <button key={school} aria-pressed={selected === i} onClick={() => setSelected(i)}>
              <Icon strokeWidth={1.4} /> <span>{school}</span>
            </button>
          ))}
        </div>
        <div className="vh-quotation" aria-hidden="true">“</div>
        <div className="vh-quotes" aria-live="polite" aria-atomic="true">
          {testimonials.map(({ name, quote, emphasis, school, students, role, sample }, i) => (
            <figure key={name} aria-hidden={selected !== i}>
              <blockquote>{quote} <em>{emphasis}</em></blockquote>
              <figcaption>
                <strong>{name}</strong>
                <span>{role} · {school}</span>
                {sample && <span>{students} students · Sample school</span>}
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="vh-speakers" role="group" aria-label="Select a testimonial">
          {testimonials.map(({ name, role }, i) => (
            <button key={name} type="button" aria-pressed={selected === i}
              aria-label={`Show ${name}, ${role}`} onClick={() => setSelected(i)}>
              <span aria-hidden="true">{name.split(' ').map(part => part[0]).join('')}</span>
              {role}
            </button>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
