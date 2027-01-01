# Table views

The columns of `/admin/views/{entity}/columns` come from the Go models. A column can only be sorted or filtered by if that
list really allows it, and columns that a list has no data for are left out, such as the number of products in a collection.
Views are private, except for one default for each list. Property labels are the same for all staff.
