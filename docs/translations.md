# Translations

Staff translate texts with `/admin/translations`. A shop asks for a language with `?locale=fr-FR` or the `x-medusa-locale`
header. What isn't translated stays in the original language. A new cart takes the language of the request, and its lines,
delivery and tax are saved in that language, also in the order. Changing the `locale` of a cart or order translates them
again. `GET /store/locales` lists the languages that are chosen in the store's settings.
